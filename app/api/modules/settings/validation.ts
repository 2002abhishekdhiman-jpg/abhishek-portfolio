import { z } from "zod";

const socialSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(500),
  platform: z.enum(["github", "linkedin", "x", "mail", "website"]),
});

export const settingsUpdateSchema = z
  .object({
    siteTitle: z.string().trim().max(160).optional(),
    siteDescription: z.string().trim().max(500).optional(),
    seoKeywords: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    contactEmail: z
      .union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(254))])
      .optional(),
    contactPhone: z.string().trim().max(40).optional(),
    contactLocation: z.string().trim().max(120).optional(),
    socialLinks: z.array(socialSchema).max(20).optional(),
    availability: z.enum(["available", "open_to_work", "not_available"]).optional(),
    showProjects: z.boolean().optional(),
    showSkills: z.boolean().optional(),
    showExperience: z.boolean().optional(),
    showEducation: z.boolean().optional(),
    showServices: z.boolean().optional(),
    showTestimonials: z.boolean().optional(),
    showBlog: z.boolean().optional(),
    showResume: z.boolean().optional(),
    maintenanceMode: z.boolean().optional(),
    analyticsEnabled: z.boolean().optional(),
    githubUsername: z.string().trim().max(100).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
