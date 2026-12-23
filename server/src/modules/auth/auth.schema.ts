import { z } from 'zod';

export const emailField = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
  email: emailField,
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(64)
    .regex(/[A-Z]/, 'Password needs one uppercase letter')
    .regex(/[0-9]/, 'Password needs one number'),
  // ADMIN is not allowed here. Admins come from the seed, and only an admin can change roles.
  role: z.enum(['PLAYER', 'OWNER']).default('PLAYER'),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const googleSchema = z.object({
  credential: z.string().min(10),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
