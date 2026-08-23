import { Job } from "../db/models/Job.js";
import { ApiError } from "../middleware/errorHandler.js";

export async function handleStatus(req, res) {
  const record = await Job.findOne({ uploadId: req.params.id });
  if (!record) throw new ApiError(404, "Job not found.");

  if (record.status === "error") {
    throw new ApiError(500, record.error || "Generation failed.");
  }

  res.json({ progress: record.progress, stage: record.stage });
}
