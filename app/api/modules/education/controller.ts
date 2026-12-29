import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as educationService from "./service";
import type {
  AdminEducationListQuery,
  EducationCreateInput,
  EducationListQuery,
  EducationUpdateInput,
} from "./validation";

export async function listEducationController(_req: Request, res: Response) {
  const query = getValidated<EducationListQuery>(res, "query");
  const result = await educationService.listEducation(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminEducationController(_req: Request, res: Response) {
  const query = getValidated<AdminEducationListQuery>(res, "query");
  const result = await educationService.listAdminEducation(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(educationService.educationCrud);
export const getEducationController = handlers.getOne;
export const removeEducationController = handlers.remove;

export async function createEducationController(req: Request, res: Response) {
  const body = getValidated<EducationCreateInput>(res, "body");
  sendSuccess(res, await educationService.educationCrud.create(body, req), {
    status: 201,
  });
}

export async function updateEducationController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<EducationUpdateInput>(res, "body");
  sendSuccess(res, await educationService.educationCrud.update(id, body, req));
}
