/** Centralized prompt templates. Keeping wording here (separate from
 *  llmClient.js) means prompts can be tuned without touching API
 *  plumbing, retries, or error handling. */

export function manualExtractionPrompt(manualText) {
  return `You are analyzing a machine manual to prepare content for a \
Work Instruction Sheet (WIS). Extract and summarize, in your own \
words, only the information relevant to an operator performing the \
procedure: step-by-step operating actions, required tools/parts, \
safety warnings, torque/tolerance specs, and inspection criteria.

Return the result as JSON with this shape:
{
  "procedureTitle": string,
  "safetyWarnings": string[],
  "toolsAndParts": string[],
  "steps": [{ "description": string, "spec": string | null }]
}

Manual content:
"""
${manualText}
"""`;
}

export function wisGenerationPrompt(extractedManual, wisStructure) {
  return `Using the extracted manual content and the target WIS \
structure below, generate a complete new Work Instruction Sheet. \
Follow the target structure's sections, step numbering style, and \
header/footer fields exactly. Write clear, imperative operator \
instructions. Populate every section with real steps derived from \
the extracted manual content — do not leave "sections" or "steps" \
empty, and do not return placeholder or example text. The selected \
layout has room for at most ${wisStructure.maxOperationRows || 9} total \
operation rows, so consolidate related actions and never exceed that limit.

Return ONLY a JSON object with this exact shape (no markdown fences, \
no commentary):
{
  "header": Record<string, string>,
  "headerHindi": Record<string, string>,
  "sections": [{ "title": string, "titleHindi": string, "steps": [{ "number": string, "instruction": string, "instructionHindi": string, "spec": string | null, "specHindi": string | null, "warning": string | null, "warningHindi": string | null }] }],
  "footer": Record<string, string>,
  "footerHindi": Record<string, string>
}

Example of a correctly filled (but unrelated) response, showing the \
expected level of detail — do not copy this content, it is only to \
illustrate the shape:
{
  "header": { "Document No.": "WIS-0021", "Revision": "A" },
  "headerHindi": { "Document No.": "डब्ल्यूआईएस-0021", "Revision": "A" },
  "sections": [
    { "title": "Preparation", "steps": [
      { "number": "1.1", "titleHindi": "तैयारी", "instruction": "Power down the machine and lock out the main isolator.", "instructionHindi": "मशीन को बंद करें और मुख्य आइसोलेटर पर लॉकआउट लगाएं।", "spec": null, "specHindi": null, "warning": "Confirm zero energy state before proceeding.", "warningHindi": "आगे बढ़ने से पहले शून्य ऊर्जा स्थिति की पुष्टि करें।" }
    ]}
  ],
  "footer": { "Approved By": "Line Supervisor" },
  "footerHindi": { "Approved By": "लाइन सुपरवाइजर" }
}

Extracted manual content (JSON):
${JSON.stringify(extractedManual, null, 2)}

Target WIS structure (JSON):
${JSON.stringify(wisStructure, null, 2)}`;
}

export function hindiTranslationPrompt(lines) {
  return `Translate each English instruction into clear, practical Hindi used by shop-floor operators.
Keep the meaning exact, do not omit technical terms, and return one Hindi line per input line in the same order.

Return ONLY JSON:
{
  "translations": string[]
}

English lines:
${JSON.stringify(lines, null, 2)}`;
}
