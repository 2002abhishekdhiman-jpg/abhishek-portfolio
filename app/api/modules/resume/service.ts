import { randomBytes } from "node:crypto";
import path from "node:path";
import type { Request } from "express";
import { logger } from "../../config/logger";
import {
  deleteStoredAsset,
  readStoredLocalFile,
  storeFile,
} from "../../services/storage.service";
import { logActivity } from "../../utils/activity";
import { ApiError } from "../../utils/api-error";
import { ResumeFileModel, ResumeModel } from "./model";
import type { ResumeUpdateInput } from "./validation";

export type UploadedResumeFile = {
  buffer: Buffer;
  size: number;
  originalname: string;
};

function isPdfBuffer(buffer: Buffer): boolean {
  return buffer.subarray(0, 5).toString("latin1") === "%PDF-";
}

const LEGACY_LOCAL_ASSET = /^[a-z0-9-]+-[a-f0-9]{24}\.pdf$/;

function safeFileName(name: string): string {
  const base = path.basename(name || "resume.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
  const trimmed = base.slice(0, 120);
  return trimmed.toLowerCase().endsWith(".pdf") ? trimmed : "resume.pdf";
}

export async function getResume() {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    return {
      available: false,
      fileUrl: "",
      updatedAt: "",
      fileName: "",
      currentVersionId: "",
    };
  }
  const currentVersionId = doc.currentVersionId ?? "";
  return {
    available: doc.available,
    fileUrl: currentVersionId ? `/api/resume/file/${currentVersionId}` : "",
    updatedAt:
      doc.updatedLabel ||
      (doc.updatedAt ? new Date(doc.updatedAt).toISOString().slice(0, 10) : ""),
    fileName: doc.fileName ?? "",
    currentVersionId,
  };
}

export async function getAdminResume() {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    return {
      available: false,
      fileUrl: "",
      updatedLabel: "",
      currentVersionId: "",
      fileName: "",
      mimeType: "",
      bytes: 0,
      versions: [],
    };
  }
  return doc;
}

/** Returns the PDF bytes for one resume version. */
export async function getResumeFile(versionId: string) {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    throw ApiError.notFound("Resume not found.");
  }
  const version = (doc.versions ?? []).find((item) => item.id === versionId);
  if (!version) {
    throw ApiError.notFound("Resume version not found.");
  }

  const fileName = safeFileName(version.originalName || doc.fileName || "resume.pdf");

  // Older versions saved during the Mongo storage fix. Do not use .lean()
  // here: it returns the bytes as a BSON Binary object, not a Buffer.
  const stored = await ResumeFileModel.findOne({ versionId }).exec();
  if (stored?.data && stored.data.length > 0) {
    const buffer = Buffer.from(stored.data);
    if (isPdfBuffer(buffer)) {
      return { buffer, fileName };
    }
  }

  // Local disk files (development and tests).
  if (version.provider === "local" && LEGACY_LOCAL_ASSET.test(version.publicId)) {
    const local = await readStoredLocalFile(version.publicId);
    if (local && isPdfBuffer(local)) {
      return { buffer: local, fileName };
    }
  }

  // Cloudinary (and any other remote URL). The server fetches the file, so
  // the browser uses our same-origin route with the correct PDF headers.
  if (version.url && /^https?:\/\//i.test(version.url)) {
    let response: Response;
    try {
      response = await fetch(version.url);
    } catch (error) {
      logger.warn({ error, versionId }, "Resume file could not be fetched");
      throw new ApiError(
        502,
        "RESUME_FETCH_FAILED",
        "The resume file could not be loaded from storage. Try again.",
      );
    }

    if (response.status === 401 || response.status === 403) {
      logger.warn(
        { versionId, status: response.status, cloudinaryError: response.headers.get("x-cld-error") },
        "Storage blocked resume delivery",
      );
      throw new ApiError(
        502,
        "RESUME_DELIVERY_BLOCKED",
        "Cloudinary blocked the resume PDF link. Enable 'Allow delivery of PDF and ZIP files' in Cloudinary Security settings, then try again.",
      );
    }

    if (response.ok) {
      const buffer = Buffer.from(await response.arrayBuffer());
      if (isPdfBuffer(buffer)) {
        return { buffer, fileName };
      }
    }
  }

  throw ApiError.notFound(
    "This resume file is no longer available. Upload the resume again.",
  );
}

export async function updateResume(input: ResumeUpdateInput, req?: Request) {
  const doc = await ResumeModel.findOneAndUpdate(
    { key: "main" },
    {
      $set: input,
      $setOnInsert: { versions: [] },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  )
    .lean()
    .exec();

  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "update",
      entity: "Resume",
      metadata: { fields: Object.keys(input) },
    },
    req,
  );

  return doc;
}

export async function uploadResume(file: UploadedResumeFile, req?: Request) {
  // Validates the file (size and PDF magic bytes) and sends it to Cloudinary
  // when credentials are set. Local disk is the development/test fallback.
  const asset = await storeFile({
    buffer: file.buffer,
    originalName: file.originalname,
    category: "resume",
  });

  const id = randomBytes(8).toString("hex");
  const originalName = safeFileName(asset.originalName || file.originalname);

  const version = {
    id,
    url: asset.url,
    publicId: asset.publicId,
    provider: asset.provider,
    resourceType: asset.resourceType,
    originalName,
    mimeType: asset.mimeType,
    bytes: asset.bytes,
    createdAt: new Date(),
  };

  const doc = await ResumeModel.findOneAndUpdate(
    { key: "main" },
    {
      $set: {
        available: true,
        fileUrl: version.url,
        currentVersionId: version.id,
        fileName: version.originalName,
        mimeType: version.mimeType,
        bytes: version.bytes,
      },
      $push: { versions: { $each: [version], $position: 0 } },
      $setOnInsert: { key: "main" },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  )
    .lean()
    .exec();

  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "upload",
      entity: "Resume",
      entityId: version.id,
      metadata: {
        versionId: version.id,
        bytes: version.bytes,
        mimeType: version.mimeType,
        originalName: version.originalName,
      },
    },
    req,
  );

  return doc;
}

export async function activateResumeVersion(versionId: string, req?: Request) {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    throw ApiError.notFound("Resume not found.");
  }
  const version = (doc.versions ?? []).find((item) => item.id === versionId);
  if (!version) {
    throw ApiError.notFound("Resume version not found.");
  }

  const updated = await ResumeModel.findOneAndUpdate(
    { key: "main" },
    {
      $set: {
        available: true,
        fileUrl: version.url,
        currentVersionId: version.id,
        fileName: version.originalName,
        mimeType: version.mimeType,
        bytes: version.bytes,
      },
    },
    { returnDocument: "after", runValidators: true },
  )
    .lean()
    .exec();

  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "update",
      entity: "Resume",
      entityId: versionId,
      metadata: { currentVersionId: versionId },
    },
    req,
  );

  return updated;
}

export async function deleteResumeVersion(versionId: string, req?: Request) {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    throw ApiError.notFound("Resume not found.");
  }
  const version = (doc.versions ?? []).find((item) => item.id === versionId);
  if (!version) {
    throw ApiError.notFound("Resume version not found.");
  }
  if (doc.currentVersionId === versionId) {
    throw ApiError.badRequest(
      "CURRENT_VERSION",
      "Activate another version before deleting the current resume.",
    );
  }

  const updated = await ResumeModel.findOneAndUpdate(
    { key: "main" },
    { $pull: { versions: { id: versionId } } },
    { returnDocument: "after" },
  )
    .lean()
    .exec();

  await ResumeFileModel.deleteOne({ versionId }).exec();

  // Older versions may still live on Cloudinary or in the local uploads folder.
  if (version.provider === "cloudinary" || LEGACY_LOCAL_ASSET.test(version.publicId)) {
    try {
      await deleteStoredAsset({
        publicId: version.publicId,
        provider: version.provider,
        resourceType: version.resourceType,
      });
    } catch (error) {
      logger.warn({ error, versionId }, "Legacy resume file could not be removed");
    }
  }

  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "delete",
      entity: "Resume",
      entityId: versionId,
      metadata: { versionId },
    },
    req,
  );

  return updated;
}
