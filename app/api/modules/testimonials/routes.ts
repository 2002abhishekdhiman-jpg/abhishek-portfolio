import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createTestimonialController,
  getTestimonialController,
  listAdminTestimonialsController,
  listTestimonialsController,
  removeTestimonialController,
  updateTestimonialController,
} from "./controller";
import {
  adminTestimonialListQuerySchema,
  testimonialCreateSchema,
  testimonialListQuerySchema,
  testimonialUpdateSchema,
} from "./validation";

export const testimonialsPublicRouter = Router();
testimonialsPublicRouter.get(
  "/",
  validate(testimonialListQuerySchema, "query"),
  listTestimonialsController,
);

export const testimonialsAdminRouter = Router();
testimonialsAdminRouter.get(
  "/",
  validate(adminTestimonialListQuerySchema, "query"),
  listAdminTestimonialsController,
);
testimonialsAdminRouter.post(
  "/",
  validate(testimonialCreateSchema, "body"),
  createTestimonialController,
);
testimonialsAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getTestimonialController,
);
testimonialsAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(testimonialUpdateSchema, "body"),
  updateTestimonialController,
);
testimonialsAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  removeTestimonialController,
);
