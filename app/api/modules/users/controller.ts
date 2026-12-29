import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { buildPaginationMeta } from "../../utils/query";
import { sendSuccess } from "../../utils/api-response";
import * as usersService from "./service";
import type { UserListQuery, UserUpdateInput } from "./validation";

export async function listUsersController(_req: Request, res: Response) {
  const query = getValidated<UserListQuery>(res, "query");
  const { items, total } = await usersService.listUsers(query);
  sendSuccess(res, items, {
    meta: buildPaginationMeta(query.page, query.limit, total),
  });
}

export async function getUserController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  sendSuccess(res, await usersService.getUserById(id));
}

export async function updateUserController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<UserUpdateInput>(res, "body");
  sendSuccess(res, await usersService.updateUser(id, body));
}
