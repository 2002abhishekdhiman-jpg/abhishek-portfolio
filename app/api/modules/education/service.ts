import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { EducationModel, type Education } from "./model";
import type {
  AdminEducationListQuery,
  EducationCreateInput,
  EducationListQuery,
  EducationUpdateInput,
} from "./validation";

const SORT_FIELDS = ["order", "startDate", "createdAt", "updatedAt", "institution"] as const;

function buildFilter(query: EducationListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Education> = {};
  if (publishedOnly) filter.published = true;
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["qualification", "institution", "summary"]),
    );
  }
  return filter;
}

export async function listEducation(query: EducationListQuery) {
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { order: 1 as const, startDate: -1 as const };
  return findPaginated(
    EducationModel,
    buildFilter(query, true),
    sort,
    query.page,
    query.limit,
  );
}

export async function listAdminEducation(query: AdminEducationListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "order");
  return findPaginated(EducationModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(EducationModel, "Education");
export const educationCrud = {
  ...baseCrud,
  create: (data: EducationCreateInput, req?: Parameters<typeof baseCrud.create>[1]) =>
    baseCrud.create({ ...data }, req),
  update: (
    id: string,
    data: EducationUpdateInput,
    req?: Parameters<typeof baseCrud.update>[2],
  ) => baseCrud.update(id, { ...data }, req),
};
