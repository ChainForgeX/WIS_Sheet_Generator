/**
 * Shared type definitions for the AI Work Instruction Sheet Generator frontend.
 */

/** Identifiers for the approved WIS layouts stored in the backend. */
export type WisTemplateId =
  | "plc-backup-upload"
  | "long-travel-drive-geared-motor"
  | "clamp-lift-axis-belt-tension";

/** A file that has been selected/uploaded by the user, plus derived metadata. */
export interface UploadedFile {
  file: File;
  name: string;
  sizeLabel: string;
  /** Local object URL used for previewing the PDF before/after upload. */
  previewUrl: string;
}

/** Response returned by POST /api/upload */
export interface UploadResponse {
  uploadId: string;
}

/** Response returned by POST /api/generate */
export interface GenerateResponse {
  status: "processing";
}

/** The named stages the backend reports while generating a WIS. */
export type GenerationStage =
  | "Analyzing Machine Manual"
  | "Understanding WIS Template"
  | "Generating Work Instruction Sheet"
  | "Preparing Excel"
  | "Complete";

/** Response returned by GET /api/status/:id */
export interface StatusResponse {
  progress: number;
  stage: GenerationStage;
}

/** Overall lifecycle of the generation flow, used to drive UI state. */
export type GenerationPhase = "idle" | "uploading" | "processing" | "complete" | "error";

/** A field-level or global validation/error message shown to the user. */
export interface AppError {
  slot?: "manual" | "images";
  message: string;
}
