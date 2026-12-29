import { z } from "zod";
import { booleanQuerySchema, listQuerySchema, slugSchema } from "../../validators/common";

const URL_PATTERN = /^(https?:\/\/|\/)/i;

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || URL_PATTERN.test(value), {
    message: "Use a valid URL.",
  });

const screenshotsSchema = z
  .array(
    z.object({
      alt: z.string().trim().min(1).max(200),
      src: optionalUrl.optional(),
    }),
  )
  .max(20);

const technologiesSchema = z.array(z.string().trim().min(1).max(60)).max(40);
const featuresSchema = z.array(z.string().trim().min(1).max(300)).max(40);

export const projectListQuerySchema = listQuerySchema.extend({
  category: z.string().trim().max(80).optional(),
  technology: z.string().trim().max(60).optional(),
  featured: booleanQuerySchema.optional(),
});

export const adminProjectListQuerySchema = projectListQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

export const projectCreateSchema = z.object({
  slug: slugSchema.optional(),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().min(1).max(10000),
  category: z.string().trim().min(1).max(80),
  technologies: technologiesSchema.default([]),
  features: featuresSchema.default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
  coverImage: optionalUrl.default(""),
  screenshots: screenshotsSchema.default([]),
  githubUrl: optionalUrl.default(""),
  liveUrl: optionalUrl.default(""),
});

export const projectUpdateSchema = z
  .object({
    slug: slugSchema.optional(),
    title: z.string().trim().min(1).max(160).optional(),
    summary: z.string().trim().min(1).max(400).optional(),
    description: z.string().trim().min(1).max(10000).optional(),
    category: z.string().trim().min(1).max(80).optional(),
    technologies: technologiesSchema.optional(),
    features: featuresSchema.optional(),
    featured: z.boolean().optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
    coverImage: optionalUrl.optional(),
    screenshots: screenshotsSchema.optional(),
    githubUrl: optionalUrl.optional(),
    liveUrl: optionalUrl.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
export type AdminProjectListQuery = z.infer<typeof adminProjectListQuerySchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
