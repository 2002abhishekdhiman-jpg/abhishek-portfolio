import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const TESTIMONIAL_STATUSES = ["pending", "approved", "rejected"] as const;

const testimonialSchema = new Schema(
  {
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorRole: { type: String, default: "", trim: true, maxlength: 160 },
    authorCompany: { type: String, default: "", trim: true, maxlength: 160 },
    avatarUrl: { type: String, default: "", trim: true, maxlength: 500 },
    quote: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: TESTIMONIAL_STATUSES,
      default: "pending",
      index: true,
    },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

testimonialSchema.index({ published: 1, status: 1, order: 1 });

export type Testimonial = InferSchemaType<typeof testimonialSchema>;
export const TestimonialModel: Model<Testimonial> =
  (models.Testimonial as Model<Testimonial>) ??
  model<Testimonial>("Testimonial", testimonialSchema);
