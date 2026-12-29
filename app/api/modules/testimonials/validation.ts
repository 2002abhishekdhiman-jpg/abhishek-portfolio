import { z } from "zod";
import { booleanQuerySchema, listQuerySchema } from "../../validators/common";

const statusSchema = z.enum(["pending", "approved", "rejected"]);

export const testimonialListQuerySchema = listQuerySchema;
export const adminTestimonialListQuerySchema = listQuerySchema.extend({
  published: booleanQuerySchema.optional(),
  featured: booleanQuerySchema.optional(),
  status: statusSchema.optional(),
});

export const testimonialCreateSchema = z.object({
  authorName: z.string().trim().min(1).max(120),
  authorRole: z.string().trim().max(160).default(""),
  authorCompany: z.string().trim().max(160).default(""),
  avatarUrl: z.string().trim().max(500).default(""),
  quote: z.string().trim().min(1).max(2000),
  status: statusSchema.default("pending"),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(100000).default(0),
});

export const testimonialUpdateSchema = z
  .object({
    authorName: z.string().trim().min(1).max(120).optional(),
    authorRole: z.string().trim().max(160).optional(),
    authorCompany: z.string().trim().max(160).optional(),
    avatarUrl: z.string().trim().max(500).optional(),
    quote: z.string().trim().min(1).max(2000).optional(),
    status: statusSchema.optional(),
    published: z.boolean().optional(),
    featured: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type TestimonialListQuery = z.infer<typeof testimonialListQuerySchema>;
export type AdminTestimonialListQuery = z.infer<typeof adminTestimonialListQuerySchema>;
export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;
export type TestimonialUpdateInput = z.infer<typeof testimonialUpdateSchema>;
