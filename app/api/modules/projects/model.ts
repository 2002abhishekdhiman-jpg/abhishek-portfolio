import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const screenshotSchema = new Schema(
  {
    alt: { type: String, required: true, trim: true, maxlength: 200 },
    src: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    category: { type: String, required: true, trim: true, maxlength: 80, index: true },
    technologies: { type: [String], default: [], index: true },
    features: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    coverImage: { type: String, trim: true, maxlength: 500 },
    screenshots: { type: [screenshotSchema], default: [] },
    githubUrl: { type: String, trim: true, maxlength: 500 },
    liveUrl: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
);

projectSchema.index({
  title: "text",
  summary: "text",
  description: "text",
  technologies: "text",
});

export type Project = InferSchemaType<typeof projectSchema>;

export const ProjectModel: Model<Project> =
  (models.Project as Model<Project>) ?? model<Project>("Project", projectSchema);
