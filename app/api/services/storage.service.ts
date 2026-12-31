import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { ApiError } from "../utils/api-error";
import {
  detectFileKind,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
} from "../utils/file-validation";

export type StorageProvider = "cloudinary" | "local";
export type StoredResourceType = "image" | "raw";

export type StoredAsset = {
  url: string;
  publicId: string;
  provider: StorageProvider;
  resourceType: StoredResourceType;
  bytes: number;
  mimeType: string;
  originalName: string;
};

function cloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET,
  );
}

export function getStorageProvider(): StorageProvider {
  if (cloudinaryConfigured()) {
    return "cloudinary";
  }
  if (env.isProduction) {
    throw new ApiError(
      503,
      "STORAGE_NOT_CONFIGURED",
      "File storage is not configured on the server.",
    );
  }
  return "local";
}

function sanitizeName(name: string): string {
  return path.basename(name || "file").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

function signCloudinary(params: Record<string, string>): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(`${sorted}${env.CLOUDINARY_API_SECRET ?? ""}`)
    .digest("hex");
}

async function uploadToCloudinary(
  buffer: Buffer,
  detected: NonNullable<ReturnType<typeof detectFileKind>>,
  category: "image" | "resume",
  originalName: string,
): Promise<StoredAsset> {
  const folder = category === "resume" ? "portfolio/resumes" : "portfolio/images";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinary({ folder, timestamp });

  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(buffer)], { type: detected.mimeType }),
    sanitizeName(originalName).replace(/\.[^.]+$/, "") +
      (detected.kind === "pdf" ? ".pdf" : `.${detected.extension}`),
  );
  form.append("api_key", env.CLOUDINARY_API_KEY ?? "");
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);

  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const resourcePath = detected.resourceType === "raw" ? "raw" : "image";
  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourcePath}/upload`,
      { method: "POST", body: form },
    );
  } catch (error) {
    logger.error({ error }, "Cloudinary upload request failed");
    throw new ApiError(502, "UPLOAD_FAILED", "The file could not be uploaded right now.");
  }

  const data = (await response.json().catch(() => null)) as
    | { secure_url?: string; public_id?: string; bytes?: number; error?: { message?: string } }
    | null;

  if (!response.ok || !data?.secure_url || !data.public_id) {
    logger.error(
      { status: response.status, message: data?.error?.message },
      "Cloudinary upload rejected",
    );
    throw new ApiError(502, "UPLOAD_FAILED", "The file could not be uploaded right now.");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    provider: "cloudinary",
    resourceType: resourcePath,
    bytes: data.bytes ?? buffer.length,
    mimeType: detected.mimeType,
    originalName: sanitizeName(originalName),
  };
}

const STORED_FILE_PATTERN = /^[a-z0-9-]+-[a-f0-9]{24}\.(png|jpg|jpeg|webp|gif|pdf)$/;

function resolveLocalPath(publicId: string): string {
  const safeName = path.basename(publicId);
  if (safeName !== publicId || !STORED_FILE_PATTERN.test(safeName)) {
    throw ApiError.badRequest("INVALID_ASSET", "Invalid asset identifier.");
  }
  const uploadDir = path.resolve(env.uploadDir);
  const resolved = path.resolve(uploadDir, safeName);
  if (!resolved.startsWith(uploadDir + path.sep)) {
    throw ApiError.badRequest("INVALID_ASSET", "Invalid asset identifier.");
  }
  return resolved;
}

/** Read a file stored on local disk. Returns null when it is missing. */
export async function readStoredLocalFile(publicId: string): Promise<Buffer | null> {
  try {
    const filePath = resolveLocalPath(publicId);
    return await fs.promises.readFile(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function storeLocally(
  buffer: Buffer,
  detected: NonNullable<ReturnType<typeof detectFileKind>>,
  category: "image" | "resume",
  originalName: string,
): Promise<StoredAsset> {
  const uploadDir = path.resolve(env.uploadDir);
  await fs.promises.mkdir(uploadDir, { recursive: true });
  const fileName = `${category}-${randomBytes(12).toString("hex")}.${detected.extension}`;
  await fs.promises.writeFile(path.join(uploadDir, fileName), buffer, { flag: "wx" });

  const baseUrl = env.API_PUBLIC_URL.replace(/\/+$/, "");
  return {
    url: `${baseUrl}/api/uploads/${fileName}`,
    publicId: fileName,
    provider: "local",
    resourceType: detected.resourceType,
    bytes: buffer.length,
    mimeType: detected.mimeType,
    originalName: sanitizeName(originalName),
  };
}

/** Validate magic bytes and store the file with the configured provider. */
export async function storeFile(input: {
  buffer: Buffer;
  originalName: string;
  category: "image" | "resume";
}): Promise<StoredAsset> {
  if (input.buffer.length === 0) {
    throw ApiError.badRequest("EMPTY_FILE", "The selected file is empty.");
  }
  if (input.category === "image" && input.buffer.length > MAX_IMAGE_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", "Images must be 5 MB or smaller.");
  }
  if (input.category === "resume" && input.buffer.length > MAX_PDF_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", "Resume files must be 10 MB or smaller.");
  }
  const detected = detectFileKind(input.buffer);
  if (!detected) {
    throw ApiError.badRequest(
      "INVALID_FILE_TYPE",
      input.category === "resume"
        ? "Resume must be a valid PDF file."
        : "Only PNG, JPG, WebP, and GIF images are allowed.",
    );
  }
  if (input.category === "resume" && detected.kind !== "pdf") {
    throw ApiError.badRequest("INVALID_FILE_TYPE", "Resume must be a valid PDF file.");
  }
  if (input.category === "image" && detected.kind !== "image") {
    throw ApiError.badRequest(
      "INVALID_FILE_TYPE",
      "Only PNG, JPG, WebP, and GIF images are allowed.",
    );
  }

  const provider = getStorageProvider();
  if (provider === "cloudinary") {
    return uploadToCloudinary(
      input.buffer,
      detected,
      input.category,
      input.originalName,
    );
  }
  return storeLocally(input.buffer, detected, input.category, input.originalName);
}

/** Delete a stored asset. Safe for repeated calls. */
export async function deleteStoredAsset(input: {
  publicId: string;
  provider?: string;
  resourceType?: string;
}): Promise<{ deleted: boolean }> {
  if (!input.publicId) {
    return { deleted: false };
  }

  if (input.provider === "cloudinary") {
    if (!cloudinaryConfigured()) {
      throw new ApiError(503, "STORAGE_NOT_CONFIGURED", "File storage is not configured on the server.");
    }
    const resourceType = input.resourceType === "raw" ? "raw" : "image";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = signCloudinary({ public_id: input.publicId, timestamp });
    const form = new FormData();
    form.append("public_id", input.publicId);
    form.append("api_key", env.CLOUDINARY_API_KEY ?? "");
    form.append("timestamp", timestamp);
    form.append("signature", signature);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`,
        { method: "POST", body: form },
      );
      const data = (await response.json().catch(() => null)) as { result?: string } | null;
      return { deleted: data?.result === "ok" };
    } catch (error) {
      logger.error({ error }, "Cloudinary delete request failed");
      throw new ApiError(502, "DELETE_FAILED", "The file could not be deleted right now.");
    }
  }

  if (input.provider === "local" || !input.provider) {
    try {
      const filePath = resolveLocalPath(input.publicId);
      await fs.promises.unlink(filePath);
      return { deleted: true };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return { deleted: false };
      }
      throw error;
    }
  }

  throw ApiError.badRequest("INVALID_ASSET", "Unknown storage provider.");
}
