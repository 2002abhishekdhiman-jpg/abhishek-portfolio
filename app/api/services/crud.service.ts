import type { Request } from "express";
import type { Model } from "mongoose";
import { ApiError } from "../utils/api-error";
import { logActivity } from "../utils/activity";

function updateAction(data: Record<string, unknown>): string {
  const keys = Object.keys(data);
  if (keys.length === 1) {
    if (keys[0] === "published" && typeof data.published === "boolean") {
      return data.published ? "publish" : "unpublish";
    }
    if (keys[0] === "status") {
      if (data.status === "approved") return "approve";
      if (data.status === "rejected") return "reject";
    }
  }
  return "update";
}

/**
 * Shared admin CRUD operations for a Mongoose model.
 * Only already-validated data reaches these functions.
 */
export function createCrudService<T>(model: Model<T>, entity: string) {
  const mutable = model as unknown as Model<Record<string, unknown>>;

  return {
    async getById(id: string) {
      const doc = await model.findById(id).lean().exec();
      if (!doc) {
        throw ApiError.notFound(`${entity} not found.`);
      }
      return doc as T;
    },

    async create(data: Record<string, unknown>, req?: Request) {
      const doc = await mutable.create(data);
      const plain = doc.toObject() as Record<string, unknown>;
      await logActivity(
        {
          actor: req?.authUser?.id,
          action: "create",
          entity,
          entityId: String(plain._id ?? ""),
          metadata: { fields: Object.keys(data) },
        },
        req,
      );
      return plain;
    },

    async update(id: string, data: Record<string, unknown>, req?: Request) {
      if (Object.keys(data).length === 0) {
        throw ApiError.badRequest("VALIDATION_ERROR", "No fields to update.");
      }
      const doc = await mutable
        .findByIdAndUpdate(
          id,
          { $set: data },
          { returnDocument: "after", runValidators: true },
        )
        .lean()
        .exec();
      if (!doc) {
        throw ApiError.notFound(`${entity} not found.`);
      }
      await logActivity(
        {
          actor: req?.authUser?.id,
          action: updateAction(data),
          entity,
          entityId: id,
          metadata: {
            fields: Object.keys(data),
            ...(typeof data.published === "boolean"
              ? { published: data.published }
              : {}),
            ...(typeof data.status === "string" ? { status: data.status } : {}),
          },
        },
        req,
      );
      return doc;
    },

    async remove(id: string, req?: Request) {
      const doc = await mutable.findByIdAndDelete(id).lean().exec();
      if (!doc) {
        throw ApiError.notFound(`${entity} not found.`);
      }
      await logActivity(
        {
          actor: req?.authUser?.id,
          action: "delete",
          entity,
          entityId: id,
        },
        req,
      );
      return { id };
    },
  };
}
