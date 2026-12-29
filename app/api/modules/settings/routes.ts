import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  getAdminSettingsController,
  getPublicSettingsController,
  updateSettingsController,
} from "./controller";
import { settingsUpdateSchema } from "./validation";

/** Public: GET /api/settings */
export const settingsPublicRouter = Router();
settingsPublicRouter.get("/", getPublicSettingsController);

/** Admin: /api/admin/settings */
export const settingsAdminRouter = Router();
settingsAdminRouter.get("/", getAdminSettingsController);
settingsAdminRouter.put(
  "/",
  validate(settingsUpdateSchema, "body"),
  updateSettingsController,
);
