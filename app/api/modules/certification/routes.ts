import { Router } from "express";
import { validate } from "../../middleware/validate";
import { idParamSchema } from "../../validators/common";
import {
  createCertificationController,
  getCertificationController,
  listAdminCertificationsController,
  listCertificationsController,
  removeCertificationController,
  updateCertificationController,
} from "./controller";
import {
  adminCertificationListQuerySchema,
  certificationCreateSchema,
  certificationListQuerySchema,
  certificationUpdateSchema,
} from "./validation";

export const certificationPublicRouter = Router();
certificationPublicRouter.get(
  "/",
  validate(certificationListQuerySchema, "query"),
  listCertificationsController,
);

export const certificationAdminRouter = Router();
certificationAdminRouter.get(
  "/",
  validate(adminCertificationListQuerySchema, "query"),
  listAdminCertificationsController,
);
certificationAdminRouter.post(
  "/",
  validate(certificationCreateSchema, "body"),
  createCertificationController,
);
certificationAdminRouter.get(
  "/:id",
  validate(idParamSchema, "params"),
  getCertificationController,
);
certificationAdminRouter.patch(
  "/:id",
  validate(idParamSchema, "params"),
  validate(certificationUpdateSchema, "body"),
  updateCertificationController,
);
certificationAdminRouter.delete(
  "/:id",
  validate(idParamSchema, "params"),
  removeCertificationController,
);
