import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import { listUsersController, getUserController, updateUserController } from "./controller";
import { userListQuerySchema, userUpdateSchema } from "./validation";

/** Mounted at /api/admin/users (behind requireAdmin). */
export const usersAdminRouter = Router();

usersAdminRouter.get("/", validate(userListQuerySchema, "query"), listUsersController);
usersAdminRouter.get("/:id", validate(idParamSchema, "params"), getUserController);
usersAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(userUpdateSchema, "body"),
  updateUserController,
);
