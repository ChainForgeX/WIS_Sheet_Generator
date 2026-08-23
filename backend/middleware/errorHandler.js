import { logger } from "../utils/logger.js";

/** Custom error class so controllers can throw with an explicit
 *  HTTP status instead of always defaulting to 500. */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/** Express error-handling middleware — must be registered last, and
 *  must keep all four (err, req, res, next) params for Express to
 *  recognize it as an error handler. */
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    logger.error(err);
  }
  res.status(statusCode).json({ message: err.message || "Internal server error" });
}

/** Wraps an async route handler so thrown/rejected errors are passed
 *  to Express's error handler instead of crashing the process. */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
