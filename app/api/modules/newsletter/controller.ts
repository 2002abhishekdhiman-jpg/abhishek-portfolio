import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { sendSuccess, sendPaginated } from "../../utils/api-response";
import * as newsletterService from "./service";
import type { SubscribeInput, UnsubscribeInput, NewsletterListQuery } from "./validation";

export async function subscribeController(_req: Request, res: Response) {
  const body = getValidated<SubscribeInput>(res, "body");
  const result = await newsletterService.subscribe(body);
  if (result.alreadyExists) {
    sendSuccess(res, { alreadySubscribed: true }, { status: 200 });
    return;
  }
  sendSuccess(res, { subscribed: true }, { status: 201 });
}

export async function unsubscribeController(_req: Request, res: Response) {
  const body = getValidated<UnsubscribeInput>(res, "body");
  const result = await newsletterService.unsubscribe(body);
  if (result.notFound) {
    sendSuccess(res, { unsubscribed: false, message: "Email not found" }, { status: 404 });
    return;
  }
  sendSuccess(res, { unsubscribed: true });
}

export async function listSubscribersController(_req: Request, res: Response) {
  const query = getValidated<NewsletterListQuery>(res, "query");
  const result = await newsletterService.listSubscribers(query);
  sendPaginated(res, result.items, result.meta);
}

export async function deleteSubscriberController(req: Request, res: Response) {
  const { id } = req.params as { id: string };
  const result = await newsletterService.deleteSubscriber(id, req);
  sendSuccess(res, result);
}