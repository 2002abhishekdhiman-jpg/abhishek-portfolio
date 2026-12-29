import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const SETTINGS_AVAILABILITY = ["available", "open_to_work", "not_available"] as const;

const socialSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    href: { type: String, required: true, trim: true, maxlength: 500 },
    platform: {
      type: String,
      enum: ["github", "linkedin", "x", "mail", "website"],
      required: true,
    },
  },
  { _id: false },
);

const settingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main", immutable: true },
    siteTitle: { type: String, default: "", trim: true, maxlength: 160 },
    siteDescription: { type: String, default: "", trim: true, maxlength: 500 },
    seoKeywords: { type: [String], default: [] },
    contactEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    contactPhone: { type: String, default: "", trim: true, maxlength: 40 },
    contactLocation: { type: String, default: "", trim: true, maxlength: 120 },
    socialLinks: { type: [socialSchema], default: [] },
    availability: {
      type: String,
      enum: SETTINGS_AVAILABILITY,
      default: "available",
    },
    showProjects: { type: Boolean, default: true },
    showSkills: { type: Boolean, default: true },
    showExperience: { type: Boolean, default: true },
    showEducation: { type: Boolean, default: true },
    showServices: { type: Boolean, default: true },
    showTestimonials: { type: Boolean, default: true },
    showBlog: { type: Boolean, default: true },
    showResume: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    analyticsEnabled: { type: Boolean, default: true },
    githubUsername: { type: String, default: "", trim: true, maxlength: 100 },
  },
  { timestamps: true, versionKey: false },
);

export type WebsiteSettings = InferSchemaType<typeof settingsSchema>;
export const WebsiteSettingsModel: Model<WebsiteSettings> =
  (models.WebsiteSettings as Model<WebsiteSettings>) ??
  model<WebsiteSettings>("WebsiteSettings", settingsSchema);
