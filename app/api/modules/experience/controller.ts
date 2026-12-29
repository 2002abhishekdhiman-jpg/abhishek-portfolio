import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as experienceService from "./service";
import type {
  AdminExperienceListQuery,
  ExperienceCreateInput,
  ExperienceListQuery,
  ExperienceUpdateInput,
} from "./validation";

export async function listExperienceController(_req: Request, res: Response) {
  const query = getValidated<ExperienceListQuery>(res, "query");
  const result = await experienceService.listExperience(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminExperienceController(_req: Request, res: Response) {
  const query = getValidated<AdminExperienceListQuery>(res, "query");
  const result = await experienceService.listAdminExperience(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(experienceService.experienceCrud);
export const getExperienceController = handlers.getOne;
export const removeExperienceController = handlers.remove;

export async function createExperienceController(req: Request, res: Response) {
  const body = getValidated<ExperienceCreateInput>(res, "body");
  sendSuccess(res, await experienceService.experienceCrud.create(body, req), {
    status: 201,
  });
}

export async function updateExperienceController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<ExperienceUpdateInput>(res, "body");
  sendSuccess(res, await experienceService.experienceCrud.update(id, body, req));
}
