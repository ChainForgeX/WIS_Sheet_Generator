import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    uploadId: { type: String, unique: true, index: true, required: true },

    manualPath: { type: String, required: true },
    wisImagePaths: { type: [String], default: [] },
    // Identifies one of the approved, version-controlled .xlsx templates.
    wisTemplate: { type: String, required: true },

    status: {
      type: String,
      enum: ["uploaded", "processing", "complete", "error"],
      default: "uploaded",
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    stage: { type: String, default: "" },

    resultPath: { type: String, default: null },
    error: { type: String, default: null },

    // TTL index: Mongo auto-deletes the document 24h after creation.
    // Pair this with utils/cleanup.js, which removes the actual files
    // from disk/storage since Mongo only deletes the record.
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
  },
  { timestamps: true }
);

export const Job = mongoose.model("Job", jobSchema);
