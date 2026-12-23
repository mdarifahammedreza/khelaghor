import { z } from "zod";

// Same rules as updateMeSchema on the server. Empty photo URL means "no photo".
export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
  photoUrl: z.union([z.url("Photo must be a valid URL"), z.literal("")]),
});

export type ProfileValues = z.infer<typeof profileSchema>;
