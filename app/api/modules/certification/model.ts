import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const certificationSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 160 },
    issueDate: { type: String, required: true, trim: true, maxlength: 40 },
    expiryDate: { type: String, default: "", trim: true, maxlength: 40 },
    credentialId: { type: String, default: "", trim: true, maxlength: 120 },
    credentialUrl: { type: String, default: "", trim: true, maxlength: 500 },
    summary: { type: String, default: "", trim: true, maxlength: 3000 },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

certificationSchema.index({ published: 1, order: 1 });

export type Certification = InferSchemaType<typeof certificationSchema>;
export const CertificationModel: Model<Certification> =
  (models.Certification as Model<Certification>) ??
  model<Certification>("Certification", certificationSchema);
