import type { Request } from "express";
import { logActivity } from "../../utils/activity";
import { findPaginated } from "../../services/repository";
import { buildSort } from "../../utils/query";
import { SubscriberModel, type Subscriber } from "./model";
import type { SubscribeInput, UnsubscribeInput, NewsletterListQuery } from "./validation";

export async function subscribe(input: SubscribeInput) {
  const existing = await SubscriberModel.findOne({ email: input.email }).exec();

  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      existing.subscribedAt = new Date();
      await existing.save();
      return { subscribed: true, alreadyExists: false, reactivated: true };
    }
    return { subscribed: false, alreadyExists: true, reactivated: false };
  }

  const doc = await SubscriberModel.create({
    email: input.email,
    name: input.name,
    source: input.source || "website",
    isActive: true,
    subscribedAt: new Date(),
  });

  return { subscribed: true, alreadyExists: false, reactivated: false, id: String(doc._id) };
}

export async function unsubscribe(input: UnsubscribeInput) {
  const existing = await SubscriberModel.findOne({ email: input.email }).exec();

  if (!existing) {
    return { unsubscribed: false, notFound: true };
  }

  existing.isActive = false;
  await existing.save();

  return { unsubscribed: true, notFound: false };
}

export async function listSubscribers(query: NewsletterListQuery) {
  const filter: any = {};
  const sort = buildSort(
    query.sort,
    query.order ?? "desc",
    ["createdAt", "email", "subscribedAt"],
    "subscribedAt",
  );
  return findPaginated(SubscriberModel, filter, sort, query.page, query.limit);
}

export async function deleteSubscriber(id: string, req?: Request) {
  const doc = await SubscriberModel.findByIdAndDelete(id).exec();
  if (!doc) {
    throw new Error("Subscriber not found");
  }

  await logActivity(
    { action: "delete", entity: "NewsletterSubscriber", entityId: id },
    req,
  );

  return { deleted: true };
}