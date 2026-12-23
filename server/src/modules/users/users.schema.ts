import { z } from 'zod';

// Only name and photo can be changed here. Email, role and block status are not in the schema,
// so zod strips them even if a client sends them.
export const updateMeSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50).optional(),
  photoUrl: z.union([z.url('Photo must be a valid URL'), z.literal('')]).optional(),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
