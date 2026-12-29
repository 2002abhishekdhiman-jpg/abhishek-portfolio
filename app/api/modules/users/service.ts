import type { QueryFilter } from "mongoose";
import { findPaginated } from "../../services/repository";
import { ApiError } from "../../utils/api-error";
import { buildSearchFilter, buildSort } from "../../utils/query";
import { UserModel, publicUserFields, type User } from "./model";
import type { UserListQuery, UserUpdateInput } from "./validation";

const SORT_FIELDS = ["createdAt", "updatedAt", "email", "name", "role"] as const;

export async function listUsers(query: UserListQuery) {
  const filter: QueryFilter<User> = {};
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.search) {
    Object.assign(filter, buildSearchFilter(query.search, ["name", "email"]));
  }

  const sort = buildSort(query.sort, query.order, SORT_FIELDS, "createdAt");
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    UserModel.find(filter)
      .select(publicUserFields)
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .lean()
      .exec(),
    UserModel.countDocuments(filter).exec(),
  ]);

  return { items, total };
}

export async function getUserById(id: string) {
  const user = await UserModel.findById(id).select(publicUserFields).lean().exec();
  if (!user) {
    throw ApiError.notFound("User not found.");
  }
  return user;
}

export async function updateUser(id: string, data: UserUpdateInput) {
  const user = await UserModel.findByIdAndUpdate(
    id,
    { $set: data },
    { returnDocument: "after", runValidators: true },
  )
    .select(publicUserFields)
    .lean()
    .exec();
  if (!user) {
    throw ApiError.notFound("User not found.");
  }
  return user;
}
