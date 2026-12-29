import { z } from "zod";
import { booleanQuerySchema, listQuerySchema, slugSchema } from "../../validators/common";

const iconSchema = z.enum([
  "fullstack",
  "frontend",
  "backend",
  "api",
  "performance",
  "maintenance",
]);

export const serviceListQuerySchema = listQuerySchema;
export const adminServiceListQuerySchema = listQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

export const serviceCreateSchema = z.object({
  slug: slugSchema.optional(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(2000),
  features: z.array(z.string().trim().min(1).max(300)).max(30).default([]),
  icon: iconSchema.default("fullstack"),
  imageUrl: z.string().trim().max(500).default(""),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const serviceUpdateSchema = z
  .object({
    slug: slugSchema.optional(),
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
    features: z.array(z.string().trim().min(1).max(300)).max(30).optional(),
    icon: iconSchema.optional(),
    imageUrl: z.string().trim().max(500).optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type ServiceListQuery = z.infer<typeof serviceListQuerySchema>;
export type AdminServiceListQuery = z.infer<typeof adminServiceListQuerySchema>;
export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
