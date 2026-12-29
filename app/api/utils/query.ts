import type { PaginationMeta } from "../types/common";

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function getSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

/** Build a sort object from an allow list. Unknown fields fall back safely. */
export function buildSort(
  sort: string | undefined,
  order: "asc" | "desc",
  allowed: readonly string[],
  fallback: string,
): Record<string, 1 | -1> {
  const field = sort && allowed.includes(sort) ? sort : fallback;
  return { [field]: order === "asc" ? 1 : -1 };
}

/** Case-insensitive search across string fields. Input is regex-escaped. */
export function buildSearchFilter(search: string, fields: readonly string[]) {
  const pattern = new RegExp(escapeRegex(search.trim()), "i");
  return {
    $or: fields.map((field) => ({ [field]: pattern })),
  };
}
