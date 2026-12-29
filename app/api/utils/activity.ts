import type { Request } from "express";
import { logger } from "../config/logger";
import { ActivityLogModel } from "../modules/analytics/models";

export type ActivityInput = {
  actor?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
};

/** Record an admin activity. Never breaks the main request on failure. */
export async function logActivity(entry: ActivityInput, req?: Request) {
  try {
    await ActivityLogModel.create({
      ...entry,
      ip: req?.ip,
    });
  } catch (error) {
    logger.warn({ error }, "Activity log could not be written");
  }
}
