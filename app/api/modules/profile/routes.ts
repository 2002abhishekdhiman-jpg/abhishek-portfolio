import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  getProfileController,
  updateProfileController,
} from "./controller";
import { profileUpdateSchema } from "./validation";

/** Public: GET /api/profile */
export const profilePublicRouter = Router();
profilePublicRouter.get("/", getProfileController);

/** Admin: GET/PUT /api/admin/profile */
export const profileAdminRouter = Router();
profileAdminRouter.get("/", getProfileController);
profileAdminRouter.put(
  "/",
  validate(profileUpdateSchema, "body"),
  updateProfileController,
);
