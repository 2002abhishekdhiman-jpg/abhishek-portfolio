import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createEducationController,
  getEducationController,
  listAdminEducationController,
  listEducationController,
  removeEducationController,
  updateEducationController,
} from "./controller";
import {
  adminEducationListQuerySchema,
  educationCreateSchema,
  educationListQuerySchema,
  educationUpdateSchema,
} from "./validation";

export const educationPublicRouter = Router();
educationPublicRouter.get(
  "/",
  validate(educationListQuerySchema, "query"),
  listEducationController,
);

export const educationAdminRouter = Router();
educationAdminRouter.get(
  "/",
  validate(adminEducationListQuerySchema, "query"),
  listAdminEducationController,
);
educationAdminRouter.post(
  "/",
  validate(educationCreateSchema, "body"),
  createEducationController,
);
educationAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getEducationController,
);
educationAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(educationUpdateSchema, "body"),
  updateEducationController,
);
educationAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  removeEducationController,
);
