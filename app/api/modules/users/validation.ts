import { z } from "zod";
import { listQuerySchema } from "../../validators/common";

export const userListQuerySchema = listQuerySchema.extend({
  role: z.enum(["admin", "editor"]).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  role: z.enum(["admin", "editor"]).optional(),
  isActive: z.boolean().optional(),
});

export type UserListQuery = z.infer<typeof userListQuerySchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
