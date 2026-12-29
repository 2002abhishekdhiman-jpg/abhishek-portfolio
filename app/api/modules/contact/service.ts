import type { Request } from "express";
import type { QueryFilter } from "mongoose";
import { findPaginated } from "../../services/repository";
import { ApiError } from "../../utils/api-error";
import { logActivity } from "../../utils/activity";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { ContactMessageModel, type ContactMessage } from "./model";
import type {
  ContactCreateInput,
  ContactListQuery,
  ContactUpdateInput,
} from "./validation";

const SORT_FIELDS = ["createdAt", "updatedAt", "status", "subject"] as const;

export async function createContactMessage(input: ContactCreateInput) {
  const doc = await ContactMessageModel.create(input);
  return {
    id: String(doc._id),
    receivedAt: doc.get("createdAt") as Date,
  };
}

export async function listContactMessages(query: ContactListQuery) {
  const filter: QueryFilter<ContactMessage> = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    Object.assign(
      filter,
      buildSearchFilter(query.search, ["name", "email", "subject", "message"]),
    );
  }
  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "createdAt");
  return findPaginated(
    ContactMessageModel,
    filter,
    sort,
    query.page,
    query.limit,
  );
}

export async function getContactMessage(id: string) {
  const doc = await ContactMessageModel.findById(id).lean().exec();
  if (!doc) {
    throw ApiError.notFound("Contact message not found.");
  }
  return doc;
}

export async function updateContactMessage(
  id: string,
  input: ContactUpdateInput,
  req?: Request,
) {
  const doc = await ContactMessageModel.findByIdAndUpdate(
    id,
    { $set: { status: input.status } },
    { returnDocument: "after", runValidators: true },
  )
    .lean()
    .exec();
  if (!doc) {
    throw ApiError.notFound("Contact message not found.");
  }
  await logActivity(
    {
      actor: req?.authUser?.id,
      action: input.status === "archived" ? "archive" : "update",
      entity: "ContactMessage",
      entityId: id,
      metadata: { status: input.status },
    },
    req,
  );
  return doc;
}

export async function deleteContactMessage(id: string, req?: Request) {
  const doc = await ContactMessageModel.findByIdAndDelete(id).lean().exec();
  if (!doc) {
    throw ApiError.notFound("Contact message not found.");
  }
  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "delete",
      entity: "ContactMessage",
      entityId: id,
    },
    req,
  );
  return { id };
}
