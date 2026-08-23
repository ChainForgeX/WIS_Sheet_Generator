import { Worker } from "bullmq";
import { queueConnection } from "./queue.js";
import { Job } from "../db/models/Job.js";
import { extractText, chunkText } from "../services/pdfExtractor.js";
import { renderExcel } from "../services/excelRenderer.js";
import {
  extractManualContent,
  generateWisContent,
} from "../llm/llmClient.js";
import { getTemplateStructure } from "../templates/wisTemplates.js";
import { logger } from "../utils/logger.js";

async function updateStage(uploadId, progress, stage) {
  await Job.updateOne({ uploadId }, { progress, stage });
}

/** Runs manual chunks through extraction and merges the results.
 *  Simple concatenation merge — swap in a dedicated "merge" LLM call
 *  if chunk boundaries start producing duplicate/contradictory steps. */
async function extractManualChunked(manualText) {
  const chunks = chunkText(manualText);
  const results = await Promise.all(chunks.map(extractManualContent));

  return results.reduce(
    (acc, r) => ({
      procedureTitle: acc.procedureTitle || r.procedureTitle,
      safetyWarnings: [...acc.safetyWarnings, ...(r.safetyWarnings || [])],
      toolsAndParts: [...acc.toolsAndParts, ...(r.toolsAndParts || [])],
      steps: [...acc.steps, ...(r.steps || [])],
    }),
    { procedureTitle: "", safetyWarnings: [], toolsAndParts: [], steps: [] }
  );
}

/** Prevent a technically valid JSON response from producing a blank WIS workbook. */
function hasUsableWisContent(wisContent) {
  return Array.isArray(wisContent?.sections) && wisContent.sections.some(
    (section) =>
      typeof section?.title === "string" &&
      section.title.trim().length > 0 &&
      Array.isArray(section.steps) &&
      section.steps.some(
        (step) => typeof step?.instruction === "string" && step.instruction.trim().length > 0
      )
  );
}

async function processGenerationJob(job) {
  const { uploadId } = job.data;
  const record = await Job.findOne({ uploadId });
  if (!record) throw new Error(`Job record not found for ${uploadId}`);

  try {
    await updateStage(uploadId, 10, "Analyzing Machine Manual...");
    const manualText = await extractText(record.manualPath);
    logger.info(`[${uploadId}] manual text length: ${manualText.length}`);
    if (manualText.trim().length < 50) {
      throw new Error(
        "Could not extract readable text from the manual PDF. It may be scanned/image-based — OCR is not yet supported."
      );
    }
    const extractedManual = await extractManualChunked(manualText);
    logger.info(`[${uploadId}] extracted manual steps: ${extractedManual.steps.length}`);

    await updateStage(uploadId, 45, "Understanding WIS Template...");
    const wisStructure = getTemplateStructure(record.wisTemplate);
    if (!wisStructure) throw new Error("The selected WIS sheet is not available.");
    logger.info(`[${uploadId}] selected WIS template: ${record.wisTemplate}`);

    await updateStage(uploadId, 75, "Generating Work Instruction Sheet...");
    const wisContent = await generateWisContent(extractedManual, wisStructure);
    logger.info(`[${uploadId}] generated sections count: ${wisContent.sections?.length ?? 0}`);

    // Fail loudly instead of silently rendering a blank PDF — this
    // surfaces as a clear error on /status instead of a confusing
    // empty download.
    if (!hasUsableWisContent(wisContent)) {
      logger.error(`[${uploadId}] LLM returned no sections. Full response:`, JSON.stringify(wisContent));
      throw new Error("Generation produced no usable WIS content. Try again, or use a clearer manual PDF.");
    }

    let resultPath;
    await updateStage(uploadId, 90, "Preparing Excel...");
    try {
      resultPath = await renderExcel(wisContent, uploadId, record.wisTemplate, record.wisImagePaths || []);
    } catch (err) {
      logger.error(`[${uploadId}] Excel generation failed`, err);
      throw new Error("Failed to generate the Excel (.xlsx) file. Please try again.");
    }

    await Job.updateOne(
      { uploadId },
      { status: "complete", progress: 100, stage: "Complete", resultPath }
    );
  } catch (err) {
    logger.error(`Generation job failed for ${uploadId}`, err);
    await Job.updateOne(
      { uploadId },
      { status: "error", error: err.message || "Generation failed" }
    );
    throw err; // let BullMQ record the failure too
  }
}

export function startWorker() {
  const worker = new Worker("generation", processGenerationJob, {
    connection: queueConnection,
    concurrency: 2, // tune based on LLM rate limits
  });

  worker.on("failed", (job, err) => {
    logger.error(`Worker job ${job?.id} failed`, err);
  });

  return worker;
}
