import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { logActivity } from "../../utils/activity";
import { logAnalyticsEvent } from "../analytics/service";
import { sendPaginated, sendSuccess } from "../../utils/api-response";
import * as contactService from "./service";
import type {
  ContactCreateInput,
  ContactListQuery,
  ContactUpdateInput,
} from "./validation";

export async function createContactController(req: Request, res: Response) {
  const body = getValidated<ContactCreateInput>(res, "body");
  const result = await contactService.createContactMessage(body);
  sendSuccess(res, { id: result.id, receivedAt: result.receivedAt }, { status: 201 });
  // Record analytics event for contact form submission
  void logAnalyticsEvent("contact_submission", req);
}

export async function listAdminContactsController(_req: Request, res: Response) {
  const query = getValidated<ContactListQuery>(res, "query");
  const result = await contactService.listContactMessages(query);
  sendPaginated(res, result.items, result.meta);
}

export async function getAdminContactController(_req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  sendSuccess(res, await contactService.getContactMessage(id));
}

export async function updateAdminContactController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  const body = getValidated<ContactUpdateInput>(res, "body");
  sendSuccess(res, await contactService.updateContactMessage(id, body, req));
}

export async function deleteAdminContactController(req: Request, res: Response) {
  const { id } = getValidated<{ id: string }>(res, "params");
  sendSuccess(res, await contactService.deleteContactMessage(id, req));
}
