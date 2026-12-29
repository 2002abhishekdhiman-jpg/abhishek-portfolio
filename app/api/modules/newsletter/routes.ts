import { Router } from "express";
import { validate } from "../../middleware/validate";
import { requirePermission } from "../../middleware/auth";
import {
  subscribeController,
  unsubscribeController,
  listSubscribersController,
  deleteSubscriberController,
} from "./controller";
import {
  subscribeSchema,
  unsubscribeSchema,
  listQuerySchema,
} from "./validation";

/** POST /api/newsletter/subscribe - Public newsletter subscription */
export const newsletterSubscribeRouter = Router();
newsletterSubscribeRouter.post(
  "/subscribe",
  validate(subscribeSchema, "body"),
  subscribeController
);

/** POST /api/newsletter/unsubscribe - Public newsletter unsubscribe */
export const newsletterUnsubscribeRouter = Router();
newsletterUnsubscribeRouter.post(
  "/unsubscribe",
  validate(unsubscribeSchema, "body"),
  unsubscribeController
);

/** Admin: GET /api/admin/newsletter/subscribers - List subscribers */
export const newsletterAdminRouter = Router();
newsletterAdminRouter.get(
  "/subscribers",
  requirePermission("settings:manage"),
  validate(listQuerySchema, "query"),
  listSubscribersController
);

/** Admin: DELETE /api/admin/newsletter/subscribers/:id - Delete subscriber */
newsletterAdminRouter.delete(
  "/subscribers/:id",
  requirePermission("settings:manage"),
  deleteSubscriberController
);