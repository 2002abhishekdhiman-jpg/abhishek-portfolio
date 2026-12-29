import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { createAdminHandlers } from "../../services/admin-controller";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as servicesService from "./service";
import type {
  AdminServiceListQuery,
  ServiceCreateInput,
  ServiceListQuery,
  ServiceUpdateInput,
} from "./validation";

export async function listServicesController(_req: Request, res: Response) {
  const query = getValidated<ServiceListQuery>(res, "query");
  const result = await servicesService.listServices(query);
  sendPaginated(res, result.items, result.meta);
}

export async function listAdminServicesController(_req: Request, res: Response) {
  const query = getValidated<AdminServiceListQuery>(res, "query");
  const result = await servicesService.listAdminServices(query);
  sendPaginated(res, result.items, result.meta);
}

const handlers = createAdminHandlers(servicesService.serviceCrud);
export const getServiceController = handlers.getOne;
export const removeServiceController = handlers.remove;

export async function createServiceController(req: Request, res: Response) {
  const body = getValidated<ServiceCreateInput>(res, "body");
  sendSuccess(res, await servicesService.serviceCrud.create(body, req), {
    status: 201,
  });
}

export async function updateServiceController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<ServiceUpdateInput>(res, "body");
  sendSuccess(res, await servicesService.serviceCrud.update(id, body, req));
}
