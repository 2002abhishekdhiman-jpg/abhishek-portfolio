import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const resumeVersionSchema = new Schema(
  {
    id: { type: String, required: true },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    publicId: { type: String, required: true, trim: true, maxlength: 500 },
    provider: { type: String, enum: ["cloudinary", "local"], required: true },
    resourceType: { type: String, enum: ["image", "raw"], default: "raw" },
    originalName: { type: String, default: "", trim: true, maxlength: 200 },
    mimeType: { type: String, default: "application/pdf" },
    bytes: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const resumeSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main", immutable: true },
    available: { type: Boolean, default: false },
    fileUrl: { type: String, default: "", trim: true, maxlength: 500 },
    updatedLabel: { type: String, default: "", trim: true, maxlength: 60 },
    currentVersionId: { type: String, default: "" },
    fileName: { type: String, default: "", trim: true, maxlength: 200 },
    mimeType: { type: String, default: "" },
    bytes: { type: Number, default: 0 },
    versions: { type: [resumeVersionSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

/** PDF bytes for one resume version. Kept in its own document (16 MB limit). */
const resumeFileSchema = new Schema(
  {
    versionId: { type: String, required: true, unique: true },
    data: { type: Buffer, required: true },
    mimeType: { type: String, default: "application/pdf" },
    bytes: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

export type Resume = InferSchemaType<typeof resumeSchema>;
export type ResumeVersion = InferSchemaType<typeof resumeVersionSchema>;
export type ResumeFile = InferSchemaType<typeof resumeFileSchema>;

export const ResumeModel: Model<Resume> =
  (models.Resume as Model<Resume>) ?? model<Resume>("Resume", resumeSchema);

export const ResumeFileModel: Model<ResumeFile> =
  (models.ResumeFile as Model<ResumeFile>) ??
  model<ResumeFile>("ResumeFile", resumeFileSchema);
