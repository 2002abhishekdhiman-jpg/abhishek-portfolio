import { z } from "zod";
import { booleanQuerySchema, listQuerySchema } from "../../validators/common";

const categorySchema = z.enum([
  "frontend",
  "backend",
  "database",
  "programming",
  "tools",
  "animation",
  "other",
]);

export const skillListQuerySchema = listQuerySchema.extend({
  category: categorySchema.optional(),
  featured: booleanQuerySchema.optional(),
});

export const adminSkillListQuerySchema = skillListQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

export const skillCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  logo: z.string().trim().max(60).default(""),
  category: categorySchema,
  description: z.string().trim().max(500).default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const skillUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    logo: z.string().trim().max(60).optional(),
    category: categorySchema.optional(),
    description: z.string().trim().max(500).optional(),
    featured: z.boolean().optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type SkillListQuery = z.infer<typeof skillListQuerySchema>;
export type AdminSkillListQuery = z.infer<typeof adminSkillListQuerySchema>;
export type SkillCreateInput = z.infer<typeof skillCreateSchema>;
export type SkillUpdateInput = z.infer<typeof skillUpdateSchema>;
