import type { Request } from "express";
import { logActivity } from "../../utils/activity";
import { WebsiteSettingsModel } from "./model";
import type { SettingsUpdateInput } from "./validation";

const PUBLIC_FIELDS =
  "siteTitle siteDescription seoKeywords contactEmail contactPhone contactLocation socialLinks availability showProjects showSkills showExperience showEducation showServices showTestimonials showBlog showResume githubUsername";

const PUBLIC_DEFAULTS = {
  siteTitle: "",
  siteDescription: "",
  seoKeywords: [] as string[],
  contactEmail: "",
  contactPhone: "",
  contactLocation: "",
  socialLinks: [] as { label: string; href: string; platform: string }[],
  availability: "available",
  showProjects: true,
  showSkills: true,
  showExperience: true,
  showEducation: true,
  showServices: true,
  showTestimonials: true,
  showBlog: true,
  showResume: true,
  githubUsername: "",
};

/** Public settings only. Internal flags are not returned. */
export async function getPublicSettings() {
  const doc = await WebsiteSettingsModel.findOne({ key: "main" })
    .select(PUBLIC_FIELDS)
    .lean()
    .exec();
  return doc ?? PUBLIC_DEFAULTS;
}

export async function getAdminSettings() {
  return WebsiteSettingsModel.findOne({ key: "main" }).lean().exec();
}

export async function updateSettings(input: SettingsUpdateInput, req?: Request) {
  const doc = await WebsiteSettingsModel.findOneAndUpdate(
    { key: "main" },
    { $set: input },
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
      entity: "WebsiteSettings",
      metadata: { fields: Object.keys(input) },
    },
    req,
  );

  return doc;
}
