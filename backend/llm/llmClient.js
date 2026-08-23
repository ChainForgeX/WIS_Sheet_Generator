import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import {
  manualExtractionPrompt,
  wisGenerationPrompt,
  hindiTranslationPrompt,
} from "./prompts.js";

function isCreditExhaustedError(error) {
  return error?.status === 429 && /no credits remaining|billing|quota|resource_exhausted/i.test(error?.message || "");
}

function generationErrorMessage(error) {
  if (isCreditExhaustedError(error)) {
    return "Gemini API quota or credits are exhausted. Add billing/credits, then try generation again.";
  }
  if (error?.status === 401) {
    return "The Gemini API key is invalid or expired. Update GEMINI_API_KEY and try again.";
  }
  return "LLM generation failed. Please try again.";
}

/** Shared call wrapper: forces JSON-mode output and retries once on
 *  transient failure (rate limit / network) before giving up.
 *  max_tokens is set explicitly — without it, reasoning models can
 *  spend their whole output budget on internal reasoning and return
 *  a near-empty JSON object, which parses fine but yields a blank
 *  document downstream. */
async function callJsonModel(prompt, { retries = 1, maxTokens = 4000 } = {}) {
  let raw;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.geminiApiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: maxTokens,
          },
        }),
      }
    );

    if (!response.ok) {
      const details = await response.text();
      const error = new Error(details || `Gemini API request failed (${response.status}).`);
      error.status = response.status;
      throw error;
    }

    const result = await response.json();
    raw = result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("");
    if (!raw || !raw.trim()) {
      throw new Error("Model returned empty content (likely truncated by max_tokens).");
    }
    return JSON.parse(raw);
  } catch (err) {
    // Retrying cannot resolve exhausted account credits and only delays the
    // useful error message shown to the user.
    if (isCreditExhaustedError(err)) {
      throw new Error(generationErrorMessage(err));
    }
    if (retries > 0) {
      logger.warn("LLM call failed or returned empty, retrying...", err.message);
      return callJsonModel(prompt, { retries: retries - 1, maxTokens });
    }
    logger.error("LLM call failed after retries. Raw response:", raw);
    throw new Error(generationErrorMessage(err));
  }
}

/** Stage 1: pull structured, operator-relevant content out of the
 *  manual's raw extracted text. Chunk upstream in pdfExtractor.js if
 *  the manual is very large; this function expects text that already
 *  fits the model's context window. */
export async function extractManualContent(manualText) {
  return callJsonModel(manualExtractionPrompt(manualText));
}

/** Generates the new WIS content, following the selected template's
 *  structure and populated from the extracted manual content. This
 *  is the largest output of the three calls, so it gets a higher
 *  token budget. */
export async function generateWisContent(extractedManual, wisStructure) {
  const wisContent = await callJsonModel(wisGenerationPrompt(extractedManual, wisStructure), {
    maxTokens: 6000,
  });

  if (!wisContent.header || typeof wisContent.header !== "object") wisContent.header = {};
  if (!wisContent.headerHindi || typeof wisContent.headerHindi !== "object") wisContent.headerHindi = {};
  if (!wisContent.footer || typeof wisContent.footer !== "object") wisContent.footer = {};
  if (!wisContent.footerHindi || typeof wisContent.footerHindi !== "object") wisContent.footerHindi = {};

  const translationTargets = [];

  function queueTranslation(container, englishKey, hindiKey) {
    if (!container || typeof container !== "object") return;
    const english = String(container[englishKey] ?? "").trim();
    const hindi = String(container[hindiKey] ?? "").trim();
    if (english && !hindi) {
      translationTargets.push({
        english,
        apply: (translated) => {
          container[hindiKey] = translated;
        },
      });
    }
  }

  for (const [key, value] of Object.entries(wisContent.header)) {
    const english = String(value ?? "").trim();
    const hindi = String(wisContent.headerHindi[key] ?? "").trim();
    if (english && !hindi) {
      translationTargets.push({
        english,
        apply: (translated) => {
          wisContent.headerHindi[key] = translated;
        },
      });
    }
  }

  for (const [key, value] of Object.entries(wisContent.footer)) {
    const english = String(value ?? "").trim();
    const hindi = String(wisContent.footerHindi[key] ?? "").trim();
    if (english && !hindi) {
      translationTargets.push({
        english,
        apply: (translated) => {
          wisContent.footerHindi[key] = translated;
        },
      });
    }
  }

  for (const section of wisContent.sections || []) {
    queueTranslation(section, "title", "titleHindi");
    for (const step of section.steps || []) {
      queueTranslation(step, "instruction", "instructionHindi");
      queueTranslation(step, "spec", "specHindi");
      queueTranslation(step, "warning", "warningHindi");
    }
  }

  if (!translationTargets.length) return wisContent;

  const CHUNK_SIZE = 80;

  try {
    for (let start = 0; start < translationTargets.length; start += CHUNK_SIZE) {
      const chunk = translationTargets.slice(start, start + CHUNK_SIZE);
      const englishLines = chunk.map((target) => target.english);
      const translated = await callJsonModel(hindiTranslationPrompt(englishLines), {
        maxTokens: 3000,
      });

      const translations = Array.isArray(translated?.translations) ? translated.translations : [];
      for (const [index, target] of chunk.entries()) {
        const translation = String(translations[index] || "").trim();
        target.apply(translation || target.english);
      }
    }
  } catch (error) {
    logger.warn("Hindi fallback translation failed, using English text.", error?.message || error);
    for (const target of translationTargets) {
      target.apply(target.english);
    }
  }

  return wisContent;
}
