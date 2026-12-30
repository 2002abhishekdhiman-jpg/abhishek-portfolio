import { z } from "zod";

export const sendMailSchema = z.object({
  to: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email address."))
    .pipe(z.string().max(254)),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(1).max(10000),
});

export type SendMailInput = z.infer<typeof sendMailSchema>;