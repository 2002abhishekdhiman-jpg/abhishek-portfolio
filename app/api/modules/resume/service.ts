import { randomBytes } from "node:crypto";
import type { Request } from "express";
import { deleteStoredAsset, storeFile } from "../../services/storage.service";
import { logActivity } from "../../utils/activity";
import { ApiError } from "../../utils/api-error";
import { ResumeModel } from "./model";
import type { ResumeUpdateInput } from "./validation";

export type UploadedResumeFile = {
  buffer: Buffer;
  size: number;
  originalname: string;
};

export async function getResume() {
  const doc = await ResumeModel.findOne({ key: "main" }).lean().exec();
  if (!doc) {
    return { available: false, fileUrl: "", updatedAt: "", fileName: "" };
  }
  return {
    available: doc.available,
    fileUrl: doc.fileUrl ?? "",
    updatedAt:
      doc.updatedLabel ||
      (doc.updatedAt ? new Date(doc.updatedAt).toISOString().slice(0, 10) : ""),
    fileName: doc.fileName ?? "",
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
  const asset = await storeFile({
    buffer: file.buffer,
    originalName: file.originalname,
    category: "resume",
  });

  const version = {
    id: randomBytes(8).toString("hex"),
    url: asset.url,
    publicId: asset.publicId,
    provider: asset.provider,
    resourceType: asset.resourceType,
    originalName: asset.originalName,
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

  await deleteStoredAsset({
    publicId: version.publicId,
    provider: version.provider,
    resourceType: version.resourceType,
  });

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
