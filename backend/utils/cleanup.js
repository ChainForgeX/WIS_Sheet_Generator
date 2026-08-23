import fs from "fs/promises";
import path from "path";
import { config } from "../config/index.js";
import { logger } from "./logger.js";

const DIRS = [config.uploadDir, config.storageDir];

/** Deletes files older than FILE_TTL_HOURS from the upload/storage
 *  directories. Mongo's TTL index expires the Job *record*, but the
 *  actual files on disk need to be swept separately — this closes
 *  that gap. Run on an interval (see server.js) or as a cron job. */
export async function cleanupOldFiles() {
  const cutoffMs = Date.now() - config.fileTtlHours * 60 * 60 * 1000;

  for (const dir of DIRS) {
    let entries;
    try {
      entries = await fs.readdir(dir);
    } catch {
      continue; // directory may not exist yet
    }

    for (const entry of entries) {
      const filePath = path.join(dir, entry);
      try {
        const stat = await fs.stat(filePath);
        if (stat.mtimeMs < cutoffMs) {
          await fs.unlink(filePath);
          logger.info("Cleanup: removed stale file", filePath);
        }
      } catch (err) {
        logger.warn("Cleanup: could not process", filePath, err.message);
      }
    }
  }
}

/** Starts the periodic cleanup sweep. */
export function startCleanupSchedule(intervalMs = 60 * 60 * 1000) {
  setInterval(() => {
    cleanupOldFiles().catch((err) => logger.error("Cleanup run failed", err));
  }, intervalMs);
}
