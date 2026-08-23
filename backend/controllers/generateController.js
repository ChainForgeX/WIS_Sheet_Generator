import { Job } from "../db/models/Job.js";
import { generationQueue } from "../queue/queue.js";
import { ApiError } from "../middleware/errorHandler.js";

export async function handleGenerate(req, res) {
  const { uploadId } = req.body;
  if (!uploadId) throw new ApiError(400, "uploadId is required.");

  const record = await Job.findOne({ uploadId });
  if (!record) throw new ApiError(404, "Upload not found.");

  await Job.updateOne(
    { uploadId },
    { status: "processing", progress: 0, stage: "Uploading files...", error: null }
  );

  await generationQueue.add("generate-wis", { uploadId });

  res.json({ status: "processing" });
}
