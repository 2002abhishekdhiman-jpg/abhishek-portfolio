import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const CONTACT_STATUSES = ["new", "read", "replied", "archived"] as const;

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: CONTACT_STATUSES,
      default: "new",
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

contactMessageSchema.index({ createdAt: -1 });

export type ContactMessage = InferSchemaType<typeof contactMessageSchema>;

export const ContactMessageModel: Model<ContactMessage> =
  (models.ContactMessage as Model<ContactMessage>) ??
  model<ContactMessage>("ContactMessage", contactMessageSchema);
