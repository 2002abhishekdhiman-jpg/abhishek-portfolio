import type { Request, Response } from "express";
import { getValidated } from "../middleware/validate";
import { sendSuccess } from "../utils/api-response";

export type CrudHandlers = {
  create(data: Record<string, unknown>, req?: Request): Promise<unknown>;
  update(
    id: string,
    data: Record<string, unknown>,
    req?: Request,
  ): Promise<unknown>;
  remove(id: string, req?: Request): Promise<unknown>;
  getById(id: string): Promise<unknown>;
};

/** Common admin controller handlers for create, read one, update, and delete. */
export function createAdminHandlers(crud: CrudHandlers) {
  return {
    create: async (req: Request, res: Response) => {
      const body = getValidated<Record<string, unknown>>(res, "body");
      sendSuccess(res, await crud.create(body, req), { status: 201 });
    },
    getOne: async (_req: Request, res: Response) => {
      const { id } = getValidated<{ id: string }>(res, "params");
      sendSuccess(res, await crud.getById(id));
    },
    update: async (req: Request, res: Response) => {
      const { id } = getValidated<{ id: string }>(res, "params");
      const body = getValidated<Record<string, unknown>>(res, "body");
      sendSuccess(res, await crud.update(id, body, req));
    },
    remove: async (req: Request, res: Response) => {
      const { id } = getValidated<{ id: string }>(res, "params");
      sendSuccess(res, await crud.remove(id, req));
    },
  };
}
