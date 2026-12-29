import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { logger } from "../config/logger";
import { ApiError } from "../utils/api-error";
import { sendError } from "../utils/api-response";

type MaybeMongoError = {
  code?: number;
  keyValue?: Record<string, unknown>;
};

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.path}`));
};

/**
 * Central error handler. Converts known errors to safe responses and never
 * sends stack traces or internal details to the client.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ApiError) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as SyntaxError & { status?: number }).status === 400
  ) {
    sendError(res, 400, "INVALID_JSON", "Request body is not valid JSON.");
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((issue) => ({
      path: issue.path,
      message: issue.message,
    }));
    sendError(res, 400, "VALIDATION_ERROR", "Request validation failed.", details);
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, 400, "INVALID_REQUEST", "Invalid request value.");
    return;
  }

  const mongoError = err as MaybeMongoError;
  if (mongoError && mongoError.code === 11000) {
    const fields = Object.keys(mongoError.keyValue ?? {});
    sendError(res, 409, "CONFLICT", "A record with this value already exists.", [
      { path: fields.join(", "), message: "Duplicate value" },
    ]);
    return;
  }

  logger.error(
    { err, method: req.method, path: req.originalUrl },
    "Unhandled request error",
  );
  sendError(res, 500, "INTERNAL_ERROR", "Something went wrong.");
};
