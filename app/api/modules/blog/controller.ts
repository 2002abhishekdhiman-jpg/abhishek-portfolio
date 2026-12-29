import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendSuccess } from "../../utils/api-response";
import { buildPaginationMeta } from "../../utils/query";
import * as blogService from "./service";
import type {
  AdminBlogListQuery,
  BlogListQuery,
  CategoryUpdateInput,
  PostUpdateInput,
} from "./validation";

export async function listPostsController(_req: Request, res: Response) {
  const query = getValidated<BlogListQuery>(res, "query");
  const { items, meta } = await blogService.listPosts(query);
  sendSuccess(res, items, {
    meta: buildPaginationMeta(query.page, query.limit, meta.total),
  });
}

export async function getPostController(_req: Request, res: Response) {
  const { slug } = getValidated<{ slug: string }>(res, "params");
  sendSuccess(res, await blogService.getPostBySlug(slug));
}

export async function listAdminPostsController(_req: Request, res: Response) {
  const query = getValidated<AdminBlogListQuery>(res, "query");
  const { items, meta } = await blogService.listAdminPosts(query);
  sendSuccess(res, items, {
    meta: buildPaginationMeta(query.page, query.limit, meta.total),
  });
}

export async function listCategoriesController(_req: Request, res: Response) {
  sendSuccess(res, await blogService.listCategories(true));
}

export async function listAdminCategoriesController(_req: Request, res: Response) {
  sendSuccess(res, await blogService.listCategories(false));
}

export async function updatePostController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<PostUpdateInput>(res, "body");
  sendSuccess(res, await blogService.postCrud.update(id, body, req));
}

export async function updateCategoryController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<CategoryUpdateInput>(res, "body");
  sendSuccess(res, await blogService.categoryCrud.update(id, body, req));
}

const postHandlers = createAdminHandlers(blogService.postCrud);
export const createPostController = postHandlers.create;
export const getAdminPostController = postHandlers.getOne;
export const removePostController = postHandlers.remove;

const categoryHandlers = createAdminHandlers(blogService.categoryCrud);
export const createCategoryController = categoryHandlers.create;
export const getCategoryController = categoryHandlers.getOne;
export const removeCategoryController = categoryHandlers.remove;
