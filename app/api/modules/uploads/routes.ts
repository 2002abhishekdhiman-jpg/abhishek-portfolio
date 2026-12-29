import { Router } from "express";
import { z } from "zod";
import { singleFileUpload } from "../../middleware/upload";
import { validate } from "../../middleware/validate";
import { deleteAssetController, uploadImageController } from "./controller";

export const deleteAssetSchema = z.object({
  publicId: z.string().trim().min(1).max(300),
  provider: z.enum(["cloudinary", "local"]).optional(),
  resourceType: z.enum(["image", "raw"]).optional(),
});

/** Admin: /api/admin/uploads (auth + CSRF + permission applied in app.ts) */
export const uploadsAdminRouter = Router();
uploadsAdminRouter.post("/image", singleFileUpload, uploadImageController);
uploadsAdminRouter.delete(
  "/",
  validate(deleteAssetSchema, "body"),
  deleteAssetController,
);
