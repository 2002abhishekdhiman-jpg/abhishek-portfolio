import type { RequestHandler } from "express";
import multer from "multer";
import { ApiError } from "../utils/api-error";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 10 },
});

/** Accept one multipart file in the "file" field and map parser errors safely. */
export const singleFileUpload: RequestHandler = (req, res, next) => {
  memoryUpload.single("file")(req, res, (error: unknown) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          next(new ApiError(413, "FILE_TOO_LARGE", "The file is too large."));
          return;
        }
        next(ApiError.badRequest("INVALID_UPLOAD", "The upload could not be processed."));
        return;
      }
      next(error);
      return;
    }
    next();
  });
};
