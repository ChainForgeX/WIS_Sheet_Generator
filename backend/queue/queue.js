import { Queue } from "bullmq";
import { config } from "../config/index.js";

// Upstash only accepts TLS connections. Accept the common redis:// URL users
// copy from configuration, but upgrade Upstash hosts to rediss:// so queue
// calls do not wait forever on an unencrypted connection.
function queueUrl(url) {
  const parsed = new URL(url);
  if (parsed.hostname.endsWith(".upstash.io") && parsed.protocol === "redis:") {
    parsed.protocol = "rediss:";
  }
  return parsed.toString();
}

const connection = { url: queueUrl(config.redisUrl) };

export const generationQueue = new Queue("generation", { connection });
export const queueConnection = connection;
