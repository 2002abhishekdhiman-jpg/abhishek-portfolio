import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as testimonialService from "./service";
import type {
  AdminTestimonialListQuery,
  TestimonialCreateInput,
  TestimonialListQuery,
  TestimonialUpdateInput,
} from "./validation";

export async function listTestimonialsController(_req: Request, res: Response) {
  const query = getValidated<TestimonialListQuery>(res, "query");
  const result = await testimonialService.listTestimonials(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminTestimonialsController(_req: Request, res: Response) {
  const query = getValidated<AdminTestimonialListQuery>(res, "query");
  const result = await testimonialService.listAdminTestimonials(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(testimonialService.testimonialCrud);
export const getTestimonialController = handlers.getOne;
export const removeTestimonialController = handlers.remove;

export async function createTestimonialController(req: Request, res: Response) {
  const body = getValidated<TestimonialCreateInput>(res, "body");
  sendSuccess(res, await testimonialService.testimonialCrud.create(body, req), {
    status: 201,
  });
}

export async function updateTestimonialController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<TestimonialUpdateInput>(res, "body");
  sendSuccess(
    res,
    await testimonialService.testimonialCrud.update(id, body, req),
  );
}
