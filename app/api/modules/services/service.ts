import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { ApiError } from "../../utils/api-error";
import { ensureUniqueSlug, toSlug } from "../../utils/slug";
import { ServiceModel, type Service } from "./model";
import type {
  AdminServiceListQuery,
  ServiceCreateInput,
  ServiceListQuery,
  ServiceUpdateInput,
} from "./validation";

const SORT_FIELDS = ["order", "title", "createdAt", "updatedAt"] as const;

function buildFilter(query: ServiceListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Service> = {};
  if (publishedOnly) filter.published = true;
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["title", "description", "features", "slug"]),
    );
  }
  return filter;
}

export async function listServices(query: ServiceListQuery) {
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { order: 1 as const, title: 1 as const };
  return findPaginated(
    ServiceModel,
    buildFilter(query, true),
    sort,
    query.page,
    query.limit,
  );
}

export async function listAdminServices(query: AdminServiceListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "order");
  return findPaginated(ServiceModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(ServiceModel, "Service");
export const serviceCrud = {
  ...baseCrud,
  async create(data: ServiceCreateInput, req?: Parameters<typeof baseCrud.create>[1]) {
    if (data.slug) {
      const duplicate = await ServiceModel.exists({ slug: data.slug });
      if (duplicate) {
        throw ApiError.conflict("A service with this slug already exists.");
      }
    }
    const slug =
      data.slug ??
      (await ensureUniqueSlug(toSlug(data.title), async (candidate) =>
        Boolean(await ServiceModel.exists({ slug: candidate })),
      ));
    return baseCrud.create({ ...data, slug }, req);
  },
  async update(id: string, data: ServiceUpdateInput, req?: Parameters<typeof baseCrud.update>[2]) {
    if (data.slug) {
      const duplicate = await ServiceModel.exists({ slug: data.slug, _id: { $ne: id } });
      if (duplicate) {
        throw ApiError.conflict("A service with this slug already exists.");
      }
    }
    return baseCrud.update(id, { ...data }, req);
  },
};
