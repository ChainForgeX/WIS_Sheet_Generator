import fs from "fs/promises";
import pdfParse from "pdf-parse";

// Rough char budget kept comfortably under the model's context
// window after accounting for the prompt wrapper + JSON response.
// Even with a 1M-token model, chunking keeps latency and cost sane.
const CHUNK_CHAR_LIMIT = 60_000;

/** Extracts raw text from a PDF file on disk. */
export async function extractText(filePath) {
  const buffer = await fs.readFile(filePath);
  const { text } = await pdfParse(buffer);
  return text;
}

/** Splits long text into chunks that stay under CHUNK_CHAR_LIMIT,
 *  breaking on paragraph boundaries where possible so steps/sections
 *  aren't split mid-sentence. */
export function chunkText(text, limit = CHUNK_CHAR_LIMIT) {
  if (text.length <= limit) return [text];

  const paragraphs = text.split(/\n{2,}/);
  const chunks = [];
  let current = "";

  for (const para of paragraphs) {
    if ((current + "\n\n" + para).length > limit) {
      if (current) chunks.push(current);
      current = para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}
