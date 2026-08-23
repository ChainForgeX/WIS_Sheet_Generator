import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { handleDownload } from "../controllers/downloadController.js";

const router = Router();

router.get("/download/:id", asyncHandler(handleDownload));

export default router;
