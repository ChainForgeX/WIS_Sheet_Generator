import { Router } from "express";
import { upload, requireManualAndTemplate, verifyPdfFiles } from "../middleware/validateUpload.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { handleUpload } from "../controllers/uploadController.js";

const router = Router();

router.post(
  "/upload",
  upload.fields([
    { name: "manual", maxCount: 1 },
    { name: "wisImages", maxCount: 12 },
  ]),
  verifyPdfFiles,
  requireManualAndTemplate,
  asyncHandler(handleUpload)
);

export default router;
