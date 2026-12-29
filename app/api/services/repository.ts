import type { QueryFilter, Model, SortOrder } from "mongoose";
import type { PaginatedResult } from "../types/common";
import { buildPaginationMeta, getSkip } from "../utils/query";

/** Shared paginated query used by module services. */
export async function findPaginated<T>(
  model: Model<T>,
  filter: QueryFilter<T>,
  sort: Record<string, SortOrder>,
  page: number,
  limit: number,
): Promise<PaginatedResult<T>> {
  const skip = getSkip(page, limit);

  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),
    model.countDocuments(filter).exec(),
  ]);

  return {
    items: items as unknown as T[],
    meta: buildPaginationMeta(page, limit, total),
  };
}
