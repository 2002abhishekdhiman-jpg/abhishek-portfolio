import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { deleteStoredAsset, storeFile } from "../../services/storage.service";
import { logActivity } from "../../utils/activity";
import { ApiError } from "../../utils/api-error";
import { sendSuccess } from "../../utils/api-response";

export async function uploadImageController(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest("MISSING_FILE", "Choose an image file to upload.");
  }

  const asset = await storeFile({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    category: "image",
  });

  await logActivity(
    {
      actor: req.authUser?.id,
      action: "upload",
      entity: "Asset",
      metadata: {
        category: "image",
        mimeType: asset.mimeType,
        bytes: asset.bytes,
        originalName: asset.originalName,
      },
    },
    req,
  );

  sendSuccess(res, asset, { status: 201 });
}

export async function deleteAssetController(req: Request, res: Response) {
  const body = getValidated<{
    publicId: string;
    provider?: "cloudinary" | "local";
    resourceType?: "image" | "raw";
  }>(res, "body");

  const result = await deleteStoredAsset(body);

  await logActivity(
    {
      actor: req.authUser?.id,
      action: "delete",
      entity: "Asset",
      metadata: { provider: body.provider ?? "local" },
    },
    req,
  );

  sendSuccess(res, result);
}
