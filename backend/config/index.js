import "dotenv/config";

/** Fails fast on boot if a required env var is missing, instead of
 *  surfacing a confusing error later mid-request. */
function required(key) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT || 5003),
  nodeEnv: process.env.NODE_ENV || "development",

  mongoUri: required("MONGO_URI"),
  redisUrl: required("REDIS_URL"),

  geminiApiKey: required("GEMINI_API_KEY"),
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.6-flash",

  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 100),
  uploadDir: process.env.UPLOAD_DIR || "./uploads",
  storageDir: process.env.STORAGE_DIR || "./storage",

  fileTtlHours: Number(process.env.FILE_TTL_HOURS || 24),

  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
};
