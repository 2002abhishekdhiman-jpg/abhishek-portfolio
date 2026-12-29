import type { QueryFilter } from "mongoose";
import { createCrudService } from "../../services/crud.service";
import { findPaginated } from "../../services/repository";
import { ApiError } from "../../utils/api-error";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { ensureUniqueSlug, toSlug } from "../../utils/slug";
import {
  BlogCategoryModel,
  BlogPostModel,
  type BlogCategory,
  type BlogPost,
} from "./model";
import type {
  AdminBlogListQuery,
  BlogListQuery,
  CategoryCreateInput,
  CategoryUpdateInput,
  PostCreateInput,
  PostUpdateInput,
} from "./validation";

const SORT_FIELDS = ["publishedAt", "createdAt", "updatedAt", "title"] as const;

function calculateReadingTime(
  content: { type?: string; text?: string; items?: string[]; code?: string }[],
  extra = "",
): number {
  const parts: string[] = [extra];
  for (const block of content) {
    if (block.text) parts.push(block.text);
    if (block.code) parts.push(block.code);
    if (block.items) parts.push(block.items.join(" "));
  }
  const words = parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.min(240, Math.max(1, Math.ceil(words / 200)));
}

async function buildPostFilter(
  query: BlogListQuery,
  publishedOnly: boolean,
): Promise<QueryFilter<BlogPost>> {
  const filter: QueryFilter<BlogPost> = {};
  if (publishedOnly) filter.published = true;
  if (query.tag) filter.tags = query.tag;
  if (query.featured !== undefined) filter.featured = query.featured;

  if (query.category) {
    const category = await BlogCategoryModel.findOne({ slug: query.category })
      .select("_id")
      .lean()
      .exec();
    if (!category) {
      // No category means no posts. Use an impossible id.
      filter.category = { $exists: false };
    } else {
      filter.category = category._id;
    }
  }

  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["title", "excerpt", "tags"]),
    );
  }
  return filter;
}

function populateCategory() {
  return { path: "category", select: "name slug" };
}

export async function listPosts(query: BlogListQuery) {
  const filter = await buildPostFilter(query, true);
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "publishedAt");
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    BlogPostModel.find(filter)
      .populate(populateCategory())
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .lean()
      .exec(),
    BlogPostModel.countDocuments(filter).exec(),
  ]);

  return { items, meta: { page: query.page, limit: query.limit, total } };
}

export async function getPostBySlug(slug: string) {
  const post = await BlogPostModel.findOne({ slug, published: true })
    .populate(populateCategory())
    .lean()
    .exec();
  if (!post) {
    throw ApiError.notFound("Blog post not found.");
  }
  return post;
}

export async function listAdminPosts(query: AdminBlogListQuery) {
  const filter = await buildPostFilter(query, false);
  if (query.published !== undefined) filter.published = query.published;
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "createdAt");
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    BlogPostModel.find(filter)
      .populate(populateCategory())
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .lean()
      .exec(),
    BlogPostModel.countDocuments(filter).exec(),
  ]);

  return { items, meta: { page: query.page, limit: query.limit, total } };
}

export async function listCategories(publishedOnly: boolean) {
  const filter: QueryFilter<BlogCategory> = publishedOnly ? { published: true } : {};
  return BlogCategoryModel.find(filter).sort({ order: 1, name: 1 }).lean().exec();
}

const basePostCrud = createCrudService(BlogPostModel, "BlogPost");
export const postCrud = {
  ...basePostCrud,
  async create(data: PostCreateInput, req?: Parameters<typeof basePostCrud.create>[1]) {
    const categoryExists = await BlogCategoryModel.exists({ _id: data.category });
    if (!categoryExists) {
      throw ApiError.badRequest("VALIDATION_ERROR", "Category does not exist.");
    }
    const slug =
      data.slug ??
      (await ensureUniqueSlug(toSlug(data.title), async (candidate) =>
        Boolean(await BlogPostModel.exists({ slug: candidate })),
      ));
    const readingTime =
      data.readingTime ?? calculateReadingTime(data.content, `${data.title} ${data.excerpt}`);
    return basePostCrud.create(
      {
        ...data,
        slug,
        readingTime,
        publishedAt: data.publishedAt ?? (data.published ? new Date() : undefined),
      },
      req,
    );
  },
  async update(id: string, data: PostUpdateInput, req?: Parameters<typeof basePostCrud.update>[2]) {
    if (data.category) {
      const categoryExists = await BlogCategoryModel.exists({ _id: data.category });
      if (!categoryExists) {
        throw ApiError.badRequest("VALIDATION_ERROR", "Category does not exist.");
      }
    }
    if (data.slug) {
      const duplicate = await BlogPostModel.exists({ slug: data.slug, _id: { $ne: id } });
      if (duplicate) {
        throw ApiError.conflict("A blog post with this slug already exists.");
      }
    }
    const existing = await BlogPostModel.findById(id).lean().exec();
    if (!existing) {
      throw ApiError.notFound("BlogPost not found.");
    }
    const payload: Record<string, unknown> = { ...data };
    if (data.readingTime === undefined && data.content) {
      payload.readingTime = calculateReadingTime(
        data.content,
        `${data.title ?? existing.title} ${data.excerpt ?? existing.excerpt}`,
      );
    }
    if (data.published === true && !data.publishedAt && !existing.publishedAt) {
      payload.publishedAt = new Date();
    }
    return basePostCrud.update(id, payload, req);
  },
};

const baseCategoryCrud = createCrudService(BlogCategoryModel, "BlogCategory");
export const categoryCrud = {
  ...baseCategoryCrud,
  async create(data: CategoryCreateInput, req?: Parameters<typeof baseCategoryCrud.create>[1]) {
    const slug =
      data.slug ??
      (await ensureUniqueSlug(toSlug(data.name), async (candidate) =>
        Boolean(await BlogCategoryModel.exists({ slug: candidate })),
      ));
    return baseCategoryCrud.create({ ...data, slug }, req);
  },
  async update(
    id: string,
    data: CategoryUpdateInput,
    req?: Parameters<typeof baseCategoryCrud.update>[2],
  ) {
    if (data.slug) {
      const duplicate = await BlogCategoryModel.exists({ slug: data.slug, _id: { $ne: id } });
      if (duplicate) {
        throw ApiError.conflict("A category with this slug already exists.");
      }
    }
    return baseCategoryCrud.update(id, { ...data }, req);
  },
  async remove(id: string, req?: Parameters<typeof baseCategoryCrud.remove>[1]) {
    const inUse = await BlogPostModel.exists({ category: id });
    if (inUse) {
      throw ApiError.badRequest(
        "CATEGORY_IN_USE",
        "This category still has blog posts. Move or delete those posts first.",
      );
    }
    return baseCategoryCrud.remove(id, req);
  },
};

export { calculateReadingTime, findPaginated };
