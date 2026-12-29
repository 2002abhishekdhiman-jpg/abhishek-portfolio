import type { Request } from "express";
import { logActivity } from "../../utils/activity";
import { ProfileModel } from "./model";
import type { ProfileUpdateInput } from "./validation";

export async function getProfile() {
  return ProfileModel.findOne({ key: "main" }).lean().exec();
}

const PROFILE_FIELDS = [
  "name",
  "title",
  "shortBio",
  "location",
  "email",
  "availability",
  "resumeInfo",
  "profileImage",
  "socials",
] as const;

export async function updateProfile(input: ProfileUpdateInput, req?: Request) {
  // Build the update field by field so nested "about" is merged safely.
  const update: Record<string, unknown> = {};
  for (const field of PROFILE_FIELDS) {
    if (input[field] !== undefined) {
      update[field] = input[field];
    }
  }

  if (input.about) {
    for (const [key, value] of Object.entries(input.about)) {
      if (value !== undefined) {
        update[`about.${key}`] = value;
      }
    }
  }

  if (Object.keys(update).length === 0) {
    return getProfile();
  }

  const profile = await ProfileModel.findOneAndUpdate(
    { key: "main" },
    { $set: update },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  )
    .lean()
    .exec();

  await logActivity(
    {
      actor: req?.authUser?.id,
      action: "update",
      entity: "Profile",
      metadata: { fields: Object.keys(update) },
    },
    req,
  );

  return profile;
}
