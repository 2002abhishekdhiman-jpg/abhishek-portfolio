import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { ExperienceModel, type Experience } from "./model";
import type {
  AdminExperienceListQuery,
  ExperienceCreateInput,
  ExperienceListQuery,
  ExperienceUpdateInput,
} from "./validation";

const SORT_FIELDS = ["order", "startDate", "createdAt", "updatedAt", "organization"] as const;

function buildFilter(query: ExperienceListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Experience> = {};
  if (publishedOnly) filter.published = true;
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["role", "organization", "summary", "highlights"]),
    );
  }
  return filter;
}

export async function listExperience(query: ExperienceListQuery) {
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { order: 1 as const, startDate: -1 as const };
  return findPaginated(
    ExperienceModel,
    buildFilter(query, true),
    sort,
    query.page,
    query.limit,
  );
}

export async function listAdminExperience(query: AdminExperienceListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "order");
  return findPaginated(ExperienceModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(ExperienceModel, "Experience");
export const experienceCrud = {
  ...baseCrud,
  create: (data: ExperienceCreateInput, req?: Parameters<typeof baseCrud.create>[1]) => {
    const payload = { ...data };
    if (payload.current) payload.endDate = "";
    return baseCrud.create(payload, req);
  },
  async update(
    id: string,
    data: ExperienceUpdateInput,
    req?: Parameters<typeof baseCrud.create>[1],
  ) {
    const payload = { ...data };
    if (payload.current === true) {
      payload.endDate = "";
    }
    return baseCrud.update(id, payload, req);
  },
};
