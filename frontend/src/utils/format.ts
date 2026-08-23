import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_LABEL } from "./constants";

/** Formats a byte count as a human-readable size label, e.g. "4.2 MB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

/** Validates a candidate upload file. Returns an error message, or null if valid. */
export function validatePdfFile(file: File): string | null {
  const isPdfExtension = file.name.toLowerCase().endsWith(".pdf");
  // MIME data is not trustworthy, but an .exe must never pass merely because
  // it declares application/pdf. The server additionally checks PDF bytes.
  if (!isPdfExtension) {
    return "Only PDF files are accepted. Please select a .pdf file.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File exceeds the ${MAX_FILE_SIZE_LABEL} size limit.`;
  }
  if (file.size === 0) {
    return "This file appears to be empty. Please select a valid PDF.";
  }
  return null;
}

/** Validates an optional reference image upload file. */
export function validateImageFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const isImageExtension = lowerName.endsWith(".png") || lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg");
  if (!isImageExtension) {
    return "Only PNG, JPG, and JPEG files are accepted for reference images.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File exceeds the ${MAX_FILE_SIZE_LABEL} size limit.`;
  }
  if (file.size === 0) {
    return "This image appears to be empty. Please select a valid image file.";
  }
  return null;
}
