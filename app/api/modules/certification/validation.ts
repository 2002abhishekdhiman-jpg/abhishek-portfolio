import { z } from "zod";
import { booleanQuerySchema, listQuerySchema } from "../../validators/common";

export const certificationListQuerySchema = listQuerySchema;
export const adminCertificationListQuerySchema = listQuerySchema.extend({
  published: booleanQuerySchema.optional(),
});

export const certificationCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  issuer: z.string().trim().min(1).max(160),
  issueDate: z.string().trim().min(1).max(40),
  expiryDate: z.string().trim().max(40).default(""),
  credentialId: z.string().trim().max(120).default(""),
  credentialUrl: z.string().trim().max(500).default(""),
  summary: z.string().trim().max(3000).default(""),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(100000).default(0),
});

export const certificationUpdateSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    issuer: z.string().trim().min(1).max(160).optional(),
    issueDate: z.string().trim().min(1).max(40).optional(),
    expiryDate: z.string().trim().max(40).optional(),
    credentialId: z.string().trim().max(120).optional(),
    credentialUrl: z.string().trim().max(500).optional(),
    summary: z.string().trim().max(3000).optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type CertificationListQuery = z.infer<typeof certificationListQuerySchema>;
export type AdminCertificationListQuery = z.infer<typeof adminCertificationListQuerySchema>;
export type CertificationCreateInput = z.infer<typeof certificationCreateSchema>;
export type CertificationUpdateInput = z.infer<typeof certificationUpdateSchema>;
