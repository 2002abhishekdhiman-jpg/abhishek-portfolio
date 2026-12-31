import { randomBytes } from "node:crypto";
import path from "node:path";
import type { Request } from "express";
import { logger } from "../../config/logger";
import { deleteStoredAsset } from "../../services/storage.service";
import { logActivity } from "../../utils/activity";
import { ApiError } from "../../utils/api-error";
import { detectFileKind, MAX_PDF_BYTES } from "../../utils/file-validation";
import { ResumeFileModel, ResumeModel } from "./model";
import type { ResumeUpdateInput } from "./validation";

export type UploadedResumeFile = {
  buffer: Buffer;
  size: number;
  originalname: string;
};

/** Old local uploads used this file name pattern in the uploads folder. */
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

  const stored = await ResumeFileModel.findOne({ versionId }).lean().exec();
  if (stored?.data) {
    return {
      buffer: Buffer.from(stored.data),
      fileName: safeFileName(version.originalName || doc.fileName || "resume.pdf"),
    };
  }

  // Older versions were saved on Cloudinary or on local disk. Try the saved
  // URL on the server so the browser never depends on that host.
  if (version.url && /^https?:\/\//i.test(version.url)) {
    try {
      const response = await fetch(version.url);
      if (response.ok) {
        const buffer = Buffer.from(await response.arrayBuffer());
        if (buffer.subarray(0, 5).toString("latin1") === "%PDF-") {
          return {
            buffer,
            fileName: safeFileName(version.originalName || "resume.pdf"),
          };
        }
      }
    } catch (error) {
      logger.warn({ error }, "Legacy resume file could not be fetched");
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
  if (file.buffer.length === 0) {
    throw ApiError.badRequest("EMPTY_FILE", "The selected file is empty.");
  }
  if (file.buffer.length > MAX_PDF_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", "Resume files must be 10 MB or smaller.");
  }
  const detected = detectFileKind(file.buffer);
  if (!detected || detected.kind !== "pdf") {
    throw ApiError.badRequest("INVALID_FILE_TYPE", "Resume must be a valid PDF file.");
  }

  const id = randomBytes(8).toString("hex");
  const originalName = safeFileName(file.originalname);

  // Store the PDF bytes in the database so preview and download always work,
  // even when the storage provider blocks public PDF links.
  await ResumeFileModel.create({
    versionId: id,
    data: file.buffer,
    mimeType: "application/pdf",
    bytes: file.buffer.length,
  });

  const version = {
    id,
    url: `/api/resume/file/${id}`,
    publicId: id,
    provider: "local" as const,
    resourceType: "raw" as const,
    originalName,
    mimeType: "application/pdf",
    bytes: file.buffer.length,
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
