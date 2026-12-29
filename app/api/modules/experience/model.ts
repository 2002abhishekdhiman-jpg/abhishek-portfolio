import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const EMPLOYMENT_TYPES = [
  "full-time",
  "part-time",
  "contract",
  "internship",
  "freelance",
  "volunteer",
] as const;

const experienceSchema = new Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 120 },
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    employmentType: {
      type: String,
      enum: [...EMPLOYMENT_TYPES, ""],
      default: "",
    },
    startDate: { type: String, required: true, trim: true, maxlength: 40 },
    endDate: { type: String, default: "", trim: true, maxlength: 40 },
    current: { type: Boolean, default: false },
    location: { type: String, default: "", trim: true, maxlength: 120 },
    summary: { type: String, default: "", trim: true, maxlength: 3000 },
    highlights: { type: [String], default: [] },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

experienceSchema.index({ published: 1, order: 1 });

export type Experience = InferSchemaType<typeof experienceSchema>;
export const ExperienceModel: Model<Experience> =
  (models.Experience as Model<Experience>) ??
  model<Experience>("Experience", experienceSchema);
