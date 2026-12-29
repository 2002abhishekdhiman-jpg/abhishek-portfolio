import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid identifier");

export const idParamSchema = z.object({ id: objectIdSchema });

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(140)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens")
  .transform((value) => value.toLowerCase());

export const slugParamSchema = z.object({ slug: slugSchema });

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  sort: z.string().trim().max(40).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

/** Treat "true"/"false" query values as booleans. */
export const booleanQuerySchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export function optionalText(max = 5000) {
  return z.string().trim().max(max).optional();
}

export function requiredText(min: number, max: number) {
  return z.string().trim().min(min).max(max);
}
