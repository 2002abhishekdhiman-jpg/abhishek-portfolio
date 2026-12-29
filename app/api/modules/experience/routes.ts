import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createExperienceController,
  getExperienceController,
  listAdminExperienceController,
  listExperienceController,
  removeExperienceController,
  updateExperienceController,
} from "./controller";
import {
  adminExperienceListQuerySchema,
  experienceCreateSchema,
  experienceListQuerySchema,
  experienceUpdateSchema,
} from "./validation";

export const experiencePublicRouter = Router();
experiencePublicRouter.get(
  "/",
  validate(experienceListQuerySchema, "query"),
  listExperienceController,
);

export const experienceAdminRouter = Router();
experienceAdminRouter.get(
  "/",
  validate(adminExperienceListQuerySchema, "query"),
  listAdminExperienceController,
);
experienceAdminRouter.post(
  "/",
  validate(experienceCreateSchema, "body"),
  createExperienceController,
);
experienceAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getExperienceController,
);
experienceAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(experienceUpdateSchema, "body"),
  updateExperienceController,
);
experienceAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  removeExperienceController,
);
