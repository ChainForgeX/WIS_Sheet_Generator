import multer from "multer";
import fs from "fs";
import path from "path";
import { config } from "../config/index.js";
import { ApiError } from "./errorHandler.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  // MIME types are supplied by the client and can be spoofed. Keep extension
  // checks here as an early filter; verifyPdfFiles below validates PDF bytes.
  if (file.fieldname === "manual") {
    if (extension !== ".pdf") {
      return cb(new ApiError(400, "Only PDF files are accepted for the machine manual."));
    }
    return cb(null, true);
  }

  if (file.fieldname === "wisImages") {
    if (![".png", ".jpg", ".jpeg"].includes(extension)) {
      return cb(new ApiError(400, "Only PNG/JPG/JPEG files are accepted for reference images."));
    }
    return cb(null, true);
  }

  return cb(new ApiError(400, "Unsupported upload field."));
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.maxFileSizeMb * 1024 * 1024 },
});

/**
 * Confirms that each uploaded file is actually a PDF, rather than merely a
 * renamed executable or a request with a forged Content-Type header. PDF
 * headers may be preceded by up to 1,024 bytes of harmless binary data.
 */
export function verifyPdfFiles(req, res, next) {
  const files = req.files?.manual || [];

  try {
    const invalidFile = files.find((file) => {
      const descriptor = fs.openSync(file.path, "r");
      try {
        const header = Buffer.alloc(1024);
        const bytesRead = fs.readSync(descriptor, header, 0, header.length, 0);
        const contents = header.subarray(0, bytesRead);
        const isWindowsExecutable = contents.subarray(0, 2).equals(Buffer.from("MZ"));
        return isWindowsExecutable || !contents.includes(Buffer.from("%PDF-"));
      } finally {
        fs.closeSync(descriptor);
      }
    });

    if (invalidFile) {
      for (const file of Object.values(req.files || {}).flat()) {
        fs.unlinkSync(file.path);
      }
      return next(new ApiError(400, "Only valid PDF files are accepted. Executable files are not allowed."));
    }
  } catch (error) {
    return next(error);
  }

  next();
}

/** Validates that both required upload slots were provided, matching
 *  the frontend's "manual" + "wis" field names. */
export function requireManualAndTemplate(req, res, next) {
  const manual = req.files?.manual?.[0];
  const wisTemplate = req.body?.wisTemplate;

  if (!manual || !wisTemplate) {
    return next(new ApiError(400, "A machine manual PDF and WIS sheet selection are required."));
  }
  next();
}
