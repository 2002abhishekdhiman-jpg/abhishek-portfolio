import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as certificationService from "./service";
import type {
  AdminCertificationListQuery,
  CertificationCreateInput,
  CertificationListQuery,
  CertificationUpdateInput,
} from "./validation";

export async function listCertificationsController(_req: Request, res: Response) {
  const query = getValidated<CertificationListQuery>(res, "query");
  const result = await certificationService.listCertifications(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminCertificationsController(_req: Request, res: Response) {
  const query = getValidated<AdminCertificationListQuery>(res, "query");
  const result = await certificationService.listAdminCertifications(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(certificationService.certificationCrud);
export const getCertificationController = handlers.getOne;
export const removeCertificationController = handlers.remove;

export async function createCertificationController(req: Request, res: Response) {
  const body = getValidated<CertificationCreateInput>(res, "body");
  sendSuccess(res, await certificationService.certificationCrud.create(body, req), {
    status: 201,
  });
}

export async function updateCertificationController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<CertificationUpdateInput>(res, "body");
  sendSuccess(res, await certificationService.certificationCrud.update(id, body, req));
}
