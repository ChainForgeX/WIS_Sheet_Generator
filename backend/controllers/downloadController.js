import { Job } from "../db/models/Job.js";
import { ApiError } from "../middleware/errorHandler.js";

export async function handleDownload(req, res) {
  const record = await Job.findOne({ uploadId: req.params.id });
  if (!record) throw new ApiError(404, "Job not found.");
  if (record.status !== "complete" || !record.resultPath) {
    throw new ApiError(409, "Generation is not complete yet.");
  }

  res.download(record.resultPath, "Generated_WIS.xlsx");
}
