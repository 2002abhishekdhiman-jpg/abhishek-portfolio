import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const SERVICE_ICONS = [
  "fullstack",
  "frontend",
  "backend",
  "api",
  "performance",
  "maintenance",
] as const;

const serviceSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    features: { type: [String], default: [] },
    icon: { type: String, enum: SERVICE_ICONS, default: "fullstack" },
    imageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

serviceSchema.index({ published: 1, order: 1 });

export type Service = InferSchemaType<typeof serviceSchema>;
export const ServiceModel: Model<Service> =
  (models.Service as Model<Service>) ?? model<Service>("Service", serviceSchema);
