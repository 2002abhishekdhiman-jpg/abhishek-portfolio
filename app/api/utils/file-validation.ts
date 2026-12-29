export type AllowedImageType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

export type DetectedFile = {
  mimeType: string;
  extension: string;
  kind: "image" | "pdf";
  resourceType: "image" | "raw";
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

function startsWith(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) return false;
  return bytes.every((value, index) => buffer[index] === value);
}

/** Detect the real file type from magic bytes. Never trust the extension or MIME header. */
export function detectFileKind(buffer: Buffer): DetectedFile | null {
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) {
    return { mimeType: "image/jpeg", extension: "jpg", kind: "image", resourceType: "image" };
  }
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mimeType: "image/png", extension: "png", kind: "image", resourceType: "image" };
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp", kind: "image", resourceType: "image" };
  }
  if (
    buffer.length >= 6 &&
    (buffer.toString("ascii", 0, 6) === "GIF87a" ||
      buffer.toString("ascii", 0, 6) === "GIF89a")
  ) {
    return { mimeType: "image/gif", extension: "gif", kind: "image", resourceType: "image" };
  }
  if (startsWith(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { mimeType: "application/pdf", extension: "pdf", kind: "pdf", resourceType: "raw" };
  }
  return null;
}

export function validateImageFile(file: { buffer: Buffer; size: number }): DetectedFile {
  if (!file || file.size === 0 || file.buffer.length === 0) {
    throw new FileValidationError("EMPTY_FILE", "The selected file is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new FileValidationError(
      "FILE_TOO_LARGE",
      "Images must be 5 MB or smaller.",
      413,
    );
  }
  const detected = detectFileKind(file.buffer);
  if (!detected || detected.kind !== "image") {
    throw new FileValidationError(
      "INVALID_FILE_TYPE",
      "Only PNG, JPG, WebP, and GIF images are allowed.",
    );
  }
  return detected;
}

export function validatePdfFile(file: { buffer: Buffer; size: number }): DetectedFile {
  if (!file || file.size === 0 || file.buffer.length === 0) {
    throw new FileValidationError("EMPTY_FILE", "The selected file is empty.");
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new FileValidationError(
      "FILE_TOO_LARGE",
      "Resume files must be 10 MB or smaller.",
      413,
    );
  }
  const detected = detectFileKind(file.buffer);
  if (!detected || detected.kind !== "pdf") {
    throw new FileValidationError("INVALID_FILE_TYPE", "Resume must be a valid PDF file.");
  }
  return detected;
}

export class FileValidationError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = "FileValidationError";
    this.code = code;
    this.statusCode = statusCode;
  }
}
