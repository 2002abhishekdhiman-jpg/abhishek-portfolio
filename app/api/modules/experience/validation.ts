import { z } from "zod";
import { booleanQuerySchema, listQuerySchema } from "../../validators/common";

export const experienceListQuerySchema = listQuerySchema;
export const adminExperienceListQuerySchema = listQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

const employmentTypeSchema = z.enum([
  "full-time",
  "part-time",
  "contract",
  "internship",
  "freelance",
  "volunteer",
  "",
]);

const highlightsSchema = z.array(z.string().trim().min(1).max(500)).max(30);

export const experienceCreateSchema = z.object({
  role: z.string().trim().min(1).max(120),
  organization: z.string().trim().min(1).max(160),
  employmentType: employmentTypeSchema.default(""),
  startDate: z.string().trim().min(1).max(40),
  endDate: z.string().trim().max(40).default(""),
  current: z.boolean().default(false),
  location: z.string().trim().max(120).default(""),
  summary: z.string().trim().max(3000).default(""),
  highlights: highlightsSchema.default([]),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const experienceUpdateSchema = z
  .object({
    role: z.string().trim().min(1).max(120).optional(),
    organization: z.string().trim().min(1).max(160).optional(),
    employmentType: employmentTypeSchema.optional(),
    startDate: z.string().trim().min(1).max(40).optional(),
    endDate: z.string().trim().max(40).optional(),
    current: z.boolean().optional(),
    location: z.string().trim().max(120).optional(),
    summary: z.string().trim().max(3000).optional(),
    highlights: highlightsSchema.optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type ExperienceListQuery = z.infer<typeof experienceListQuerySchema>;
export type AdminExperienceListQuery = z.infer<typeof adminExperienceListQuerySchema>;
export type ExperienceCreateInput = z.infer<typeof experienceCreateSchema>;
export type ExperienceUpdateInput = z.infer<typeof experienceUpdateSchema>;
