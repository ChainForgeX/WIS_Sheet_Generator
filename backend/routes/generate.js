import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { handleGenerate } from "../controllers/generateController.js";

const router = Router();

router.post("/generate", asyncHandler(handleGenerate));

export default router;
