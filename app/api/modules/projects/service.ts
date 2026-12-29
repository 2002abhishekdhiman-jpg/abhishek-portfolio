import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { ApiError } from "../../utils/api-error";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { ensureUniqueSlug, toSlug } from "../../utils/slug";
import { ProjectModel, type Project } from "./model";
import type {
  AdminProjectListQuery,
  ProjectCreateInput,
  ProjectListQuery,
  ProjectUpdateInput,
} from "./validation";

const SORT_FIELDS = ["createdAt", "updatedAt", "title", "order", "category"] as const;
const SEARCH_FIELDS = ["title", "summary", "description", "category", "technologies"] as const;

function buildProjectFilter(query: ProjectListQuery, publishedOnly: boolean) {
  const filter: QueryFilter<Project> = {};
  if (publishedOnly) {
    filter.published = true;
  }
  if (query.category) filter.category = query.category;
  if (query.technology) filter.technologies = query.technology;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.search) {
    Object.assign(filter, buildSearchFilter(query.search, SEARCH_FIELDS));
  }
  return filter;
}

export async function listProjects(query: ProjectListQuery) {
  const filter = buildProjectFilter(query, true);
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "createdAt");
  return findPaginated(ProjectModel, filter, sort, query.page, query.limit);
}

export async function getProjectBySlug(slug: string) {
  const project = await ProjectModel.findOne({ slug, published: true }).lean().exec();
  if (!project) {
    throw ApiError.notFound("Project not found.");
  }
  return project;
}

export async function listAdminProjects(query: AdminProjectListQuery) {
  const filter = buildProjectFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "createdAt");
  return findPaginated(ProjectModel, filter, sort, query.page, query.limit);
}

const baseCrud = createCrudService(ProjectModel, "Project");

export const projectCrud = {
  ...baseCrud,
  async create(data: ProjectCreateInput, req?: Parameters<typeof baseCrud.create>[1]) {
    if (data.slug) {
      const duplicate = await ProjectModel.exists({ slug: data.slug });
      if (duplicate) {
        throw ApiError.conflict("A project with this slug already exists.");
      }
    }
    const slug =
      data.slug ??
      (await ensureUniqueSlug(toSlug(data.title), async (candidate) =>
        Boolean(await ProjectModel.exists({ slug: candidate })),
      ));
    return baseCrud.create({ ...data, slug }, req);
  },
  async update(id: string, data: ProjectUpdateInput, req?: Parameters<typeof baseCrud.update>[2]) {
    if (data.slug) {
      const duplicate = await ProjectModel.exists({ slug: data.slug, _id: { $ne: id } });
      if (duplicate) {
        throw ApiError.conflict("A project with this slug already exists.");
      }
    }
    return baseCrud.update(id, { ...data }, req);
  },
};
