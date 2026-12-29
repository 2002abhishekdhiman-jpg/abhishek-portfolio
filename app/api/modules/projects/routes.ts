import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema, slugParamSchema } from "../../validators/common";
import {
  createProjectController,
  getAdminProjectController,
  getProjectController,
  listAdminProjectsController,
  listProjectsController,
  removeProjectController,
  updateProjectController,
} from "./controller";
import {
  adminProjectListQuerySchema,
  projectCreateSchema,
  projectListQuerySchema,
  projectUpdateSchema,
} from "./validation";

/** Public: /api/projects */
export const projectsPublicRouter = Router();
projectsPublicRouter.get(
  "/",
  validate(projectListQuerySchema, "query"),
  listProjectsController,
);
projectsPublicRouter.get(
  "/:slug",
  validate(slugParamSchema, "params"),
  getProjectController,
);

/** Admin: /api/admin/projects */
export const projectsAdminRouter = Router();
projectsAdminRouter.get(
  "/",
  validate(adminProjectListQuerySchema, "query"),
  listAdminProjectsController,
);
projectsAdminRouter.post(
  "/",
  validate(projectCreateSchema, "body"),
  createProjectController,
);
projectsAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getAdminProjectController,
);
projectsAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(projectUpdateSchema, "body"),
  updateProjectController,
);
projectsAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  removeProjectController,
);
