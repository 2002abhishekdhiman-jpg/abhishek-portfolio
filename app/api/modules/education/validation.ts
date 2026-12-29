import { z } from "zod";
import { booleanQuerySchema, listQuerySchema } from "../../validators/common";

export const educationListQuerySchema = listQuerySchema;
export const adminEducationListQuerySchema = listQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

const highlightsSchema = z.array(z.string().trim().min(1).max(500)).max(20);

export const educationCreateSchema = z.object({
  qualification: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(160),
  startDate: z.string().trim().min(1).max(40),
  endDate: z.string().trim().max(40).default(""),
  location: z.string().trim().max(120).default(""),
  summary: z.string().trim().max(3000).default(""),
  highlights: highlightsSchema.default([]),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const educationUpdateSchema = z
  .object({
    qualification: z.string().trim().min(1).max(160).optional(),
    institution: z.string().trim().min(1).max(160).optional(),
    startDate: z.string().trim().min(1).max(40).optional(),
    endDate: z.string().trim().max(40).optional(),
    location: z.string().trim().max(120).optional(),
    summary: z.string().trim().max(3000).optional(),
    highlights: highlightsSchema.optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type EducationListQuery = z.infer<typeof educationListQuerySchema>;
export type AdminEducationListQuery = z.infer<typeof adminEducationListQuerySchema>;
export type EducationCreateInput = z.infer<typeof educationCreateSchema>;
export type EducationUpdateInput = z.infer<typeof educationUpdateSchema>;
