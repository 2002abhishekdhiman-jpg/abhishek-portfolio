import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { CertificationModel, type Certification } from "./model";
import type {
  AdminCertificationListQuery,
  CertificationCreateInput,
  CertificationListQuery,
  CertificationUpdateInput,
} from "./validation";

const SORT_FIELDS = ["order", "issueDate", "createdAt", "updatedAt", "issuer", "title"] as const;

function buildFilter(query: CertificationListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Certification> = {};
  if (publishedOnly) filter.published = true;
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["title", "issuer", "summary"]),
    );
  }
  return filter;
}

export async function listCertifications(query: CertificationListQuery) {
  const sort = query.sort
    ? buildSort(query.sort, query.order, SORT_FIELDS, "order")
    : { order: 1 as const, issueDate: -1 as const };
  return findPaginated(
    CertificationModel,
    buildFilter(query, true),
    sort,
    query.page,
    query.limit,
  );
}

export async function listAdminCertifications(query: AdminCertificationListQuery) {
  const filter = buildFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "order");
  return findPaginated(CertificationModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(CertificationModel, "Certification");
export const certificationCrud = {
  ...baseCrud,
  create: (data: CertificationCreateInput, req?: Parameters<typeof baseCrud.create>[1]) =>
    baseCrud.create({ ...data }, req),
  update: (
    id: string,
    data: CertificationUpdateInput,
    req?: Parameters<typeof baseCrud.update>[2],
  ) => baseCrud.update(id, { ...data }, req),
};
