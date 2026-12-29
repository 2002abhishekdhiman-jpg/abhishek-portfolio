import { z } from "zod";
import { listQuerySchema } from "../../validators/common";

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email address."))
    .pipe(z.string().max(254)),
  subject: z
    .string()
    .trim()
    .min(2, "Subject must be at least 2 characters.")
    .max(200),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(5000),
});

export const contactListQuerySchema = listQuerySchema.extend({
  status: z.enum(["new", "read", "replied", "archived"]).optional(),
});

export const contactUpdateSchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]),
});

export type ContactCreateInput = z.infer<typeof contactCreateSchema>;
export type ContactListQuery = z.infer<typeof contactListQuerySchema>;
export type ContactUpdateInput = z.infer<typeof contactUpdateSchema>;
