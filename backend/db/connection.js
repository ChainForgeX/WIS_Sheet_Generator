import mongoose from "mongoose";
import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";

export async function connectDB() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(config.mongoUri);
  logger.info("MongoDB connected");

  mongoose.connection.on("error", (err) => {
    logger.error("MongoDB connection error", err);
  });
}
