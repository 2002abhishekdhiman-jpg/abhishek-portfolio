import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const educationSchema = new Schema(
  {
    qualification: { type: String, required: true, trim: true, maxlength: 160 },
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    startDate: { type: String, required: true, trim: true, maxlength: 40 },
    endDate: { type: String, default: "", trim: true, maxlength: 40 },
    location: { type: String, default: "", trim: true, maxlength: 120 },
    summary: { type: String, default: "", trim: true, maxlength: 3000 },
    highlights: { type: [String], default: [] },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

educationSchema.index({ published: 1, order: 1 });

export type Education = InferSchemaType<typeof educationSchema>;
export const EducationModel: Model<Education> =
  (models.Education as Model<Education>) ?? model<Education>("Education", educationSchema);
