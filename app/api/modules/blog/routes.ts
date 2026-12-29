import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema, slugParamSchema } from "../../validators/common";
import {
  createCategoryController,
  createPostController,
  getAdminPostController,
  getCategoryController,
  getPostController,
  listAdminCategoriesController,
  listAdminPostsController,
  listCategoriesController,
  listPostsController,
  removeCategoryController,
  removePostController,
  updateCategoryController,
  updatePostController,
} from "./controller";
import {
  adminBlogListQuerySchema,
  blogListQuerySchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  postCreateSchema,
  postUpdateSchema,
} from "./validation";

/** Public: /api/blog */
export const blogPublicRouter = Router();
blogPublicRouter.get(
  "/posts",
  validate(blogListQuerySchema, "query"),
  listPostsController,
);
blogPublicRouter.get(
  "/posts/:slug",
  validate(slugParamSchema, "params"),
  getPostController,
);
blogPublicRouter.get("/categories", listCategoriesController);

/** Admin: /api/admin/blog */
export const blogAdminRouter = Router();
blogAdminRouter.get(
  "/posts",
  validate(adminBlogListQuerySchema, "query"),
  listAdminPostsController,
);
blogAdminRouter.post("/posts", validate(postCreateSchema, "body"), createPostController);
blogAdminRouter.get(
  "/posts/:id",
  validate(idParamSchema, "params"),
  getAdminPostController,
);
blogAdminRouter.patch(
  "/posts/:id",
  validate(idParamSchema, "params"),
  validate(postUpdateSchema, "body"),
  updatePostController,
);
blogAdminRouter.delete(
  "/posts/:id",
  validate(idParamSchema, "params"),
  removePostController,
);

blogAdminRouter.get("/categories", listAdminCategoriesController);
blogAdminRouter.post(
  "/categories",
  validate(categoryCreateSchema, "body"),
  createCategoryController,
);
blogAdminRouter.get(
  "/categories/:id",
  validate(idParamSchema, "params"),
  getCategoryController,
);
blogAdminRouter.patch(
  "/categories/:id",
  validate(idParamSchema, "params"),
  validate(categoryUpdateSchema, "body"),
  updateCategoryController,
);
blogAdminRouter.delete(
  "/categories/:id",
  validate(idParamSchema, "params"),
  removeCategoryController,
);
