import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createSkillController,
  getSkillController,
  listAdminSkillsController,
  listSkillsController,
  removeSkillController,
  updateSkillController,
} from "./controller";
import {
  adminSkillListQuerySchema,
  skillCreateSchema,
  skillListQuerySchema,
  skillUpdateSchema,
} from "./validation";

export const skillsPublicRouter = Router();
skillsPublicRouter.get(
  "/",
  validate(skillListQuerySchema, "query"),
  listSkillsController,
);

export const skillsAdminRouter = Router();
skillsAdminRouter.get(
  "/",
  validate(adminSkillListQuerySchema, "query"),
  listAdminSkillsController,
);
skillsAdminRouter.post("/", validate(skillCreateSchema, "body"), createSkillController);
skillsAdminRouter.get("/:id", validate(idParamSchema, "params"), getSkillController);
skillsAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(skillUpdateSchema, "body"),
  updateSkillController,
);
skillsAdminRouter.delete("/:id", validate(idParamSchema, "params"), removeSkillController);
