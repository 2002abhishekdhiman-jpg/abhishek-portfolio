import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const SKILL_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "programming",
  "tools",
  "animation",
  "other",
] as const;

const skillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    logo: { type: String, default: "", trim: true, maxlength: 60 },
    category: { type: String, required: true, enum: SKILL_CATEGORIES, index: true },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

skillSchema.index({ name: 1, category: 1 }, { unique: true });

export type Skill = InferSchemaType<typeof skillSchema>;
export const SkillModel: Model<Skill> =
  (models.Skill as Model<Skill>) ?? model<Skill>("Skill", skillSchema);
