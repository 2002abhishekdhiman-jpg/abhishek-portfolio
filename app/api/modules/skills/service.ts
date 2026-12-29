import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { SkillModel, type Skill } from "./model";
import type {
  AdminSkillListQuery,
  SkillCreateInput,
  SkillListQuery,
  SkillUpdateInput,
} from "./validation";

const SORT_FIELDS = ["category", "order", "name", "createdAt", "updatedAt"] as const;

function buildFilter(query: SkillListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Skill> = {};
  if (publishedOnly) filter.published = true;
  if (query.category) filter.category = query.category;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.search) {
    Object.assign(filter, buildSearchFilter(query.search, ["name", "description"]));
  }
  return filter;
}

export async function listSkills(query: SkillListQuery) {
  const filter = buildFilter(query, true);
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { category: 1 as const, order: 1 as const, name: 1 as const };
  return findPaginated(SkillModel, filter, sort, query.page, query.limit);
}

export async function listAdminSkills(query: AdminSkillListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "category");
  return findPaginated(SkillModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(SkillModel, "Skill");
export const skillCrud = {
  ...baseCrud,
  create: (data: SkillCreateInput, req?: Parameters<typeof baseCrud.create>[1]) =>
    baseCrud.create({ ...data }, req),
  update: (id: string, data: SkillUpdateInput, req?: Parameters<typeof baseCrud.update>[2]) =>
    baseCrud.update(id, { ...data }, req),
};
