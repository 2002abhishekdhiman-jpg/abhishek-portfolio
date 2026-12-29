import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { ApiError } from "../../utils/api-error";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { TestimonialModel, type Testimonial } from "./model";
import type {
  AdminTestimonialListQuery,
  TestimonialCreateInput,
  TestimonialListQuery,
  TestimonialUpdateInput,
} from "./validation";

const SORT_FIELDS = ["order", "createdAt", "updatedAt", "authorName", "status"] as const;

function buildFilter(query: TestimonialListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Testimonial> = {};
  if (publishedOnly) {
    filter.published = true;
    filter.status = "approved";
  }
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, [
        "authorName",
        "authorRole",
        "authorCompany",
        "quote",
      ]),
    );
  }
  return filter;
}

export async function listTestimonials(query: TestimonialListQuery) {
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { order: 1 as const, createdAt: -1 as const };
  return findPaginated(
    TestimonialModel,
    buildFilter(query, true),
    sort,
    query.page,
    query.limit,
  );
}

export async function listAdminTestimonials(query: AdminTestimonialListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.status !== undefined) filter.status = query.status;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "order");
  return findPaginated(TestimonialModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(TestimonialModel, "Testimonial");
export const testimonialCrud = {
  ...baseCrud,
  async create(data: TestimonialCreateInput, req?: Parameters<typeof baseCrud.create>[1]) {
    if (data.published && data.status !== "approved") {
      throw ApiError.badRequest(
        "VALIDATION_ERROR",
        "Approve the testimonial before publishing it.",
      );
    }
    return baseCrud.create({ ...data }, req);
  },
  async update(
    id: string,
    data: TestimonialUpdateInput,
    req?: Parameters<typeof baseCrud.create>[1],
  ) {
    const existing = await baseCrud.getById(id);
    const current = existing as unknown as { status?: string; published?: boolean };
    const nextStatus = data.status ?? current.status ?? "pending";
    let nextPublished = data.published ?? current.published ?? false;

    if (nextStatus === "rejected") {
      nextPublished = false;
    }
    if (nextPublished && nextStatus !== "approved") {
      throw ApiError.badRequest(
        "VALIDATION_ERROR",
        "Approve the testimonial before publishing it.",
      );
    }

    const payload: Record<string, unknown> = { ...data };
    if (nextStatus === "rejected") payload.published = false;
    if (data.published && nextPublished) payload.published = true;

    return baseCrud.update(id, payload, req);
  },
};
