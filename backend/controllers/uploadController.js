import { nanoid } from "nanoid";
import { Job } from "../db/models/Job.js";
import { getWisTemplate } from "../templates/wisTemplates.js";

export async function handleUpload(req, res) {
  const uploadId = nanoid(12);
  const manualFile = req.files.manual[0];
  const wisImageFiles = req.files.wisImages || [];
  const wisTemplate = req.body.wisTemplate;

  if (!getWisTemplate(wisTemplate)) {
    throw new Error("The selected WIS sheet is not available.");
  }

  await Job.create({
    uploadId,
    manualPath: manualFile.path,
    wisImagePaths: wisImageFiles.map((file) => file.path),
    wisTemplate,
    status: "uploaded",
  });

  res.json({ uploadId });
}
