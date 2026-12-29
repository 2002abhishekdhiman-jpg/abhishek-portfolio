import { Router } from "express";
import { z } from "zod";
import { requirePermission } from "../../middleware/auth";
import { analyticsRateLimiter } from "../../middleware/rate-limit";
import { validate } from "../../middleware/validate";
import {
  listActivityController,
  listEventsController,
  recordEventController,
} from "./controller";
import {
  analyticsEventCreateSchema,
  analyticsListQuerySchema,
} from "./validation";

/** Public: POST /api/analytics/events */
export const analyticsPublicRouter = Router();
analyticsPublicRouter.post(
  "/events",
  analyticsRateLimiter,
  validate(analyticsEventCreateSchema, "body"),
  recordEventController,
);

const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/** Admin: /api/admin/analytics */
export const analyticsAdminRouter = Router();
analyticsAdminRouter.get(
  "/events",
  validate(analyticsListQuerySchema, "query"),
  listEventsController,
);
analyticsAdminRouter.get(
  "/activity",
  requirePermission("activity:read"),
  validate(pageQuerySchema, "query"),
  listActivityController,
);
