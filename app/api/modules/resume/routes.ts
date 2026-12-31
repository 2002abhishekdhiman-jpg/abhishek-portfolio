import { Router } from "express";
import { singleFileUpload } from "../../middleware/upload";
import { validate } from "../../middleware/validate";
import {
  activateResumeVersionController,
  deleteResumeVersionController,
  getAdminResumeController,
  getResumeController,
  getResumeFileController,
  updateResumeController,
  uploadResumeController,
} from "./controller";
import { resumeUpdateSchema, resumeVersionParamSchema } from "./validation";

export const resumePublicRouter = Router();
resumePublicRouter.get("/", getResumeController);
resumePublicRouter.get(
  "/file/:versionId",
  validate(resumeVersionParamSchema, "params"),
  getResumeFileController,
);

export const resumeAdminRouter = Router();
resumeAdminRouter.get("/", getAdminResumeController);
resumeAdminRouter.put(
  "/",
  validate(resumeUpdateSchema, "body"),
  updateResumeController,
);
resumeAdminRouter.post("/upload", singleFileUpload, uploadResumeController);
resumeAdminRouter.post(
  "/versions/:versionId/activate",
  validate(resumeVersionParamSchema, "params"),
  activateResumeVersionController,
);
resumeAdminRouter.delete(
  "/versions/:versionId",
  validate(resumeVersionParamSchema, "params"),
  deleteResumeVersionController,
);
