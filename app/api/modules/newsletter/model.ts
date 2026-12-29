import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const subscriberSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    subscribedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ["website", "admin", "api"],
      default: "website",
    },
  },
  { timestamps: true, versionKey: false }
);

subscriberSchema.index({ subscribedAt: -1 });
export type Subscriber = InferSchemaType<typeof subscriberSchema>;
export const SubscriberModel: Model<Subscriber> =
  (models.NewsletterSubscriber as Model<Subscriber>) ?? model<Subscriber>("NewsletterSubscriber", subscriberSchema);