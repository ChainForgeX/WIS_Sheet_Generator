import type { GenerationStage } from "../types/App";

export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_FILE_SIZE_LABEL = "100 MB";

export const ACCEPTED_EXTENSION = ".pdf";
export const ACCEPTED_IMAGE_EXTENSIONS = ".png,.jpg,.jpeg";
export const MAX_IMAGE_COUNT = 12;

export const STAGE_LABELS: Record<GenerationStage, string> = {
  "Analyzing Machine Manual": "Analyzing Machine Manual...",
  "Understanding WIS Template": "Understanding WIS Template...",
  "Generating Work Instruction Sheet": "Generating Work Instruction Sheet...",
  "Preparing Excel": "Preparing Excel...",
  Complete: "Work Instruction Sheet ready.",
};

export const APP_VERSION = "v1.0";
