import { z } from "zod";
import {
  booleanQuerySchema,
  listQuerySchema,
  objectIdSchema,
  slugSchema,
} from "../../validators/common";

const blockSchema = z
  .object({
    type: z.enum(["paragraph", "heading", "list", "code"]),
    text: z.string().trim().max(20000).optional(),
    items: z.array(z.string().trim().min(1).max(1000)).max(60).optional(),
    language: z.string().trim().max(30).optional(),
    code: z.string().max(20000).optional(),
  })
  .superRefine((block, ctx) => {
    if ((block.type === "paragraph" || block.type === "heading") && !block.text) {
      ctx.addIssue({ code: "custom", path: ["text"], message: "Text is required." });
    }
    if (block.type === "list" && (!block.items || block.items.length === 0)) {
      ctx.addIssue({ code: "custom", path: ["items"], message: "List items are required." });
    }
    if (block.type === "code" && !block.code) {
      ctx.addIssue({ code: "custom", path: ["code"], message: "Code is required." });
    }
  });

export const blogListQuerySchema = listQuerySchema.extend({
  category: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(60).optional(),
  featured: booleanQuerySchema.optional(),
});

export const adminBlogListQuerySchema = blogListQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

const postFields = {
  slug: slugSchema.optional(),
  title: z.string().trim().min(1).max(200),
  excerpt: z.string().trim().min(1).max(500),
  content: z.array(blockSchema).min(1).max(100),
  category: objectIdSchema,
  tags: z.array(z.string().trim().min(1).max(60)).max(20),
  published: z.boolean(),
  featured: z.boolean(),
  publishedAt: z.coerce.date().optional(),
  coverImage: z.string().trim().max(500),
  seoTitle: z.string().trim().max(200),
  seoDescription: z.string().trim().max(320),
  authorName: z.string().trim().max(120),
  authorTitle: z.string().trim().max(120),
  readingTime: z.coerce.number().int().min(1).max(240).optional(),
};

export const postCreateSchema = z.object({
  ...postFields,
  tags: postFields.tags.default([]),
  published: postFields.published.default(false),
  featured: postFields.featured.default(false),
  coverImage: postFields.coverImage.default(""),
  seoTitle: postFields.seoTitle.default(""),
  seoDescription: postFields.seoDescription.default(""),
  authorName: postFields.authorName.default(""),
  authorTitle: postFields.authorTitle.default(""),
});

export const postUpdateSchema = z
  .object({
    ...postFields,
    title: postFields.title.optional(),
    excerpt: postFields.excerpt.optional(),
    content: postFields.content.optional(),
    category: postFields.category.optional(),
    tags: postFields.tags.optional(),
    published: postFields.published.optional(),
    featured: postFields.featured.optional(),
    coverImage: postFields.coverImage.optional(),
    seoTitle: postFields.seoTitle.optional(),
    seoDescription: postFields.seoDescription.optional(),
    authorName: postFields.authorName.optional(),
    authorTitle: postFields.authorTitle.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: slugSchema.optional(),
  description: z.string().trim().max(500).default(""),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const categoryUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    slug: slugSchema.optional(),
    description: z.string().trim().max(500).optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type BlogListQuery = z.infer<typeof blogListQuerySchema>;
export type AdminBlogListQuery = z.infer<typeof adminBlogListQuerySchema>;
export type PostCreateInput = z.infer<typeof postCreateSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
