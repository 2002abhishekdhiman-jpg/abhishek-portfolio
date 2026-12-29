import { z } from "zod";

export const resumeUpdateSchema = z
  .object({
    available: z.boolean().optional(),
    updatedLabel: z.string().trim().max(60).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export const resumeVersionParamSchema = z.object({
  versionId: z.string().regex(/^[a-f0-9]{16}$/, "Invalid version identifier"),
});

export type ResumeUpdateInput = z.infer<typeof resumeUpdateSchema>;
