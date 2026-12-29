import { z } from "zod";

const socialSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(500),
  platform: z.enum(["github", "linkedin", "x", "mail", "website"]),
});

const aboutSchema = z.object({
  introduction: z.string().trim().max(5000).optional(),
  background: z.string().trim().max(5000).optional(),
  developmentInterests: z.string().trim().max(5000).optional(),
  technicalInterests: z.string().trim().max(5000).optional(),
  careerGoals: z.string().trim().max(5000).optional(),
  journey: z.string().trim().max(5000).optional(),
});

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    shortBio: z.string().trim().max(600).optional(),
    location: z.string().trim().max(120).optional(),
    email: z
      .union([
        z.literal(""),
        z
          .string()
          .trim()
          .toLowerCase()
          .pipe(z.email("Enter a valid email address."))
          .pipe(z.string().max(254)),
      ])
      .optional(),
    availability: z
      .enum(["available", "open_to_work", "not_available"])
      .optional(),
    resumeInfo: z.string().trim().max(2000).optional(),
    profileImage: z.string().trim().max(500).optional(),
    socials: z.array(socialSchema).max(20).optional(),
    about: aboutSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
