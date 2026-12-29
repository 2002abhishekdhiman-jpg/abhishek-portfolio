import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as projectsService from "./service";
import type {
  AdminProjectListQuery,
  ProjectListQuery,
  ProjectUpdateInput,
} from "./validation";

export async function listProjectsController(_req: Request, res: Response) {
  const query = getValidated<ProjectListQuery>(res, "query");
  const result = await projectsService.listProjects(query);
  sendPaginated(res, result.items, result.meta);
}

export async function getProjectController(_req: Request, res: Response) {
  const { slug } = getValidated<{ slug: string }>(res, "params");
  sendSuccess(res, await projectsService.getProjectBySlug(slug));
}

export async function listAdminProjectsController(_req: Request, res: Response) {
  const query = getValidated<AdminProjectListQuery>(res, "query");
  const result = await projectsService.listAdminProjects(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(projectsService.projectCrud);

export const createProjectController = handlers.create;
export const getAdminProjectController = handlers.getOne;
export const removeProjectController = handlers.remove;

export async function updateProjectController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<ProjectUpdateInput>(res, "body");
  sendSuccess(res, await projectsService.projectCrud.update(id, body, req));
}
