import type { Request } from "express";
import type { QueryFilter } from "mongoose";
import { findPaginated } from "../../services/repository";
import { buildSort } from "../../utils/query";
import {
  ActivityLogModel,
  AnalyticsEventModel,
  type ActivityLog,
  type AnalyticsEvent,
} from "./models";
import type { AnalyticsEventInput, AnalyticsListQuery } from "./validation";

export async function recordAnalyticsEvent(input: AnalyticsEventInput) {
  const doc = await AnalyticsEventModel.create(input);
  return { id: String(doc._id) };
}

export async function logAnalyticsEvent(eventType: string, req: Request) {
  try {
    const path = req.route?.path || req.path || "/";
    const referrer = req.headers?.referer || "";
    await AnalyticsEventModel.create({
      eventType,
      path,
      referrer,
    });
  } catch (error) {
    // Best-effort; never break the main request
  }
}

export async function listAnalyticsEvents(query: AnalyticsListQuery) {
  const filter: QueryFilter<AnalyticsEvent> = {};
  if (query.eventType) filter.eventType = query.eventType;
  const sort = buildSort(
    query.sort,
    query.order,
    ["createdAt", "eventType"],
    "createdAt",
  );
  return findPaginated(AnalyticsEventModel, filter, sort, query.page, query.limit);
}

export async function listActivityLogs(page: number, limit: number) {
  return findPaginated(
    ActivityLogModel,
    {} as QueryFilter<ActivityLog>,
    { createdAt: -1 },
    page,
    limit,
  );
}
