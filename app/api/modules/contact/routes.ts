import { Router } from "express";
import { contactRateLimiter } from "../../middleware/rate-limit";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createContactController,
  deleteAdminContactController,
  getAdminContactController,
  listAdminContactsController,
  updateAdminContactController,
} from "./controller";
import {
  contactCreateSchema,
  contactListQuerySchema,
  contactUpdateSchema,
} from "./validation";

/** Public: POST /api/contact */
export const contactPublicRouter = Router();
contactPublicRouter.post(
  "/",
  contactRateLimiter,
  validate(contactCreateSchema, "body"),
  createContactController,
);

/** Admin: /api/admin/contact */
export const contactAdminRouter = Router();
contactAdminRouter.get(
  "/",
  validate(contactListQuerySchema, "query"),
  listAdminContactsController,
);
contactAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getAdminContactController,
);
contactAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(contactUpdateSchema, "body"),
  updateAdminContactController,
);
contactAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  deleteAdminContactController,
);
