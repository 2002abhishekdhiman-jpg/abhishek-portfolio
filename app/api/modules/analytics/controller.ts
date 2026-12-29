import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as analyticsService from "./service";
import type { AnalyticsEventInput, AnalyticsListQuery } from "./validation";

export async function recordEventController(_req: Request, res: Response) {
  const body = getValidated<AnalyticsEventInput>(res, "body");
  const created = await analyticsService.recordAnalyticsEvent(body);
  sendSuccess(res, created, { status: 202 });
}

export async function listEventsController(_req: Request, res: Response) {
  const query = getValidated<AnalyticsListQuery>(res, "query");
  const result = await analyticsService.listAnalyticsEvents(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listActivityController(_req: Request, res: Response) {
  const query = getValidated<{ page: number; limit: number }>(res, "query");
  const result = await analyticsService.listActivityLogs(query.page, query.limit);
  sendPaginated(res, result.items, result.meta);
}
