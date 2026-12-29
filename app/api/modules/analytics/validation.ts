import { z } from "zod";
import { listQuerySchema } from "../../validators/common";

export const analyticsEventCreateSchema = z.object({
  eventType: z.string().trim().min(1).max(60),
  path: z.string().trim().min(1).max(500).startsWith("/"),
  referrer: z.string().trim().max(500).optional(),
});

export const analyticsListQuerySchema = listQuerySchema.extend({
  eventType: z.string().trim().max(60).optional(),
});

export type AnalyticsEventInput = z.infer<typeof analyticsEventCreateSchema>;
export type AnalyticsListQuery = z.infer<typeof analyticsListQuerySchema>;
