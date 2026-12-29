import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createServiceController,
  getServiceController,
  listAdminServicesController,
  listServicesController,
  removeServiceController,
  updateServiceController,
} from "./controller";
import {
  adminServiceListQuerySchema,
  serviceCreateSchema,
  serviceListQuerySchema,
  serviceUpdateSchema,
} from "./validation";

export const servicesPublicRouter = Router();
servicesPublicRouter.get(
  "/",
  validate(serviceListQuerySchema, "query"),
  listServicesController,
);

export const servicesAdminRouter = Router();
servicesAdminRouter.get(
  "/",
  validate(adminServiceListQuerySchema, "query"),
  listAdminServicesController,
);
servicesAdminRouter.post("/", validate(serviceCreateSchema, "body"), createServiceController);
servicesAdminRouter.get("/:id", validate(idParamSchema, "params"), getServiceController);
servicesAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(serviceUpdateSchema, "body"),
  updateServiceController,
);
servicesAdminRouter.delete("/:id", validate(idParamSchema, "params"), removeServiceController);
