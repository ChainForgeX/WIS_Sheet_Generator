import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { handleStatus } from "../controllers/statusController.js";

const router = Router();

router.get("/status/:id", asyncHandler(handleStatus));

export default router;
