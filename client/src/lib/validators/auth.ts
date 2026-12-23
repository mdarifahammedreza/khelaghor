import { z } from "zod";

// Same rules as server/src/modules/auth/auth.schema.ts, so the user sees errors before the request.
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(64)
      .regex(/[A-Z]/, "Password needs one uppercase letter")
      .regex(/[0-9]/, "Password needs one number"),
    confirmPassword: z.string(),
    role: z.enum(["PLAYER", "OWNER"]),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
