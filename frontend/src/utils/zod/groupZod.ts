import { z } from "zod";

export const CreateGroupFormSchema = z.object({
  name: z
    .string()
    .min(3, "Group name must be at least 3 characters.")
    .max(50, "Group name cannot exceed 50 characters."),
   avatar: z.instanceof(File).nullable().optional(),
});

export type CreateGroupFormData = z.infer<typeof CreateGroupFormSchema>;


export const InviteFormSchema = z.object({
  emails: z.string().optional(),
});