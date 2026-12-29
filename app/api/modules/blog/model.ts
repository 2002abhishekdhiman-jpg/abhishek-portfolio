import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

export type BlogCategory = InferSchemaType<typeof categorySchema>;
export const BlogCategoryModel: Model<BlogCategory> =
  (models.BlogCategory as Model<BlogCategory>) ??
  model<BlogCategory>("BlogCategory", categorySchema);

const blockSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["paragraph", "heading", "list", "code"],
      required: true,
    },
    text: { type: String, trim: true, maxlength: 20000 },
    items: { type: [String], default: undefined },
    language: { type: String, trim: true, maxlength: 30 },
    code: { type: String, maxlength: 20000 },
  },
  { _id: false },
);

const postSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    excerpt: { type: String, required: true, trim: true, maxlength: 500 },
    content: { type: [blockSchema], default: [] },
    category: {
      type: Schema.Types.ObjectId,
      ref: "BlogCategory",
      required: true,
      index: true,
    },
    tags: { type: [String], default: [], index: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date },
    coverImage: { type: String, trim: true, maxlength: 500 },
    seoTitle: { type: String, default: "", trim: true, maxlength: 200 },
    seoDescription: { type: String, default: "", trim: true, maxlength: 320 },
    authorName: { type: String, default: "", trim: true, maxlength: 120 },
    authorTitle: { type: String, default: "", trim: true, maxlength: 120 },
    readingTime: { type: Number, default: 1, min: 1, max: 240 },
  },
  { timestamps: true, versionKey: false },
);

postSchema.index({ published: 1, publishedAt: -1 });
postSchema.index({ title: "text", excerpt: "text", tags: "text" });

export type BlogPost = InferSchemaType<typeof postSchema>;
export const BlogPostModel: Model<BlogPost> =
  (models.BlogPost as Model<BlogPost>) ?? model<BlogPost>("BlogPost", postSchema);
