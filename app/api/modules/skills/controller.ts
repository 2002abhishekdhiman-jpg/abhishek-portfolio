import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as skillsService from "./service";
import type {
  AdminSkillListQuery,
  SkillCreateInput,
  SkillListQuery,
  SkillUpdateInput,
} from "./validation";

export async function listSkillsController(_req: Request, res: Response) {
  const query = getValidated<SkillListQuery>(res, "query");
  const result = await skillsService.listSkills(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminSkillsController(_req: Request, res: Response) {
  const query = getValidated<AdminSkillListQuery>(res, "query");
  const result = await skillsService.listAdminSkills(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(skillsService.skillCrud);
export const getSkillController = handlers.getOne;
export const removeSkillController = handlers.remove;

export async function createSkillController(req: Request, res: Response) {
  const body = getValidated<SkillCreateInput>(res, "body");
  sendSuccess(res, await skillsService.skillCrud.create(body, req), { status: 201 });
}

export async function updateSkillController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<SkillUpdateInput>(res, "body");
  sendSuccess(res, await skillsService.skillCrud.update(id, body, req));
}
