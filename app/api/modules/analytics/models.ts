import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const analyticsEventSchema = new Schema(
  {
    eventType: { type: String, required: true, trim: true, maxlength: 60, index: true },
    path: { type: String, required: true, trim: true, maxlength: 500 },
    referrer: { type: String, default: "", trim: true, maxlength: 500 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true, versionKey: false },
);

analyticsEventSchema.index({ createdAt: -1 });

export type AnalyticsEvent = InferSchemaType<typeof analyticsEventSchema>;

export const AnalyticsEventModel: Model<AnalyticsEvent> =
  (models.AnalyticsEvent as Model<AnalyticsEvent>) ??
  model<AnalyticsEvent>("AnalyticsEvent", analyticsEventSchema);

const activityLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true, trim: true, maxlength: 80 },
    entity: { type: String, required: true, trim: true, maxlength: 80 },
    entityId: { type: String, default: "", trim: true, maxlength: 120 },
    metadata: { type: Schema.Types.Mixed },
    ip: { type: String, default: "", trim: true, maxlength: 100 },
  },
  { timestamps: true, versionKey: false },
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ entity: 1, entityId: 1 });

export type ActivityLog = InferSchemaType<typeof activityLogSchema>;

export const ActivityLogModel: Model<ActivityLog> =
  (models.ActivityLog as Model<ActivityLog>) ??
  model<ActivityLog>("ActivityLog", activityLogSchema);
