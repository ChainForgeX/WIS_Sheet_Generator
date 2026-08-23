import express from "express";
import cors from "cors";
import fs from "fs";
import { config } from "./config/index.js";
import { connectDB } from "./db/connection.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { startWorker } from "./queue/worker.js";
import { startCleanupSchedule } from "./utils/cleanup.js";
import { logger } from "./utils/logger.js";

import uploadRoute from "./routes/upload.js";
import generateRoute from "./routes/generate.js";
import statusRoute from "./routes/status.js";
import downloadRoute from "./routes/download.js";

// Ensure upload/storage directories exist before Multer and the Excel renderer write to them.
for (const dir of [config.uploadDir, config.storageDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const app = express();

// Vite may be opened through either localhost or 127.0.0.1 during local
// development. Treat both loopback origins as the same trusted frontend so a
// successful upload is not blocked by the browser before generation starts.
const allowedOrigins = [config.clientOrigin, "http://127.0.0.1:5173"];
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Logs every incoming request — confirms whether the frontend is
// actually reaching this server at all (helpful when debugging
// mock-mode / wrong-baseURL / CORS issues).
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

app.use("/api", uploadRoute);
app.use("/api", generateRoute);
app.use("/api", statusRoute);
app.use("/api", downloadRoute);

app.get("/health", (req, res) => res.json({ ok: true }));

app.use(errorHandler);

async function start() {
  await connectDB();
  startWorker();
  startCleanupSchedule();

  app.listen(config.port, () => {
    logger.info(`WIS Generator backend listening on port ${config.port}`);
  });
}

start().catch((err) => {
  logger.error("Failed to start server", err);
  process.exit(1);
});
