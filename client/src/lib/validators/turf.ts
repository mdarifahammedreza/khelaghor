import { z } from "zod";

// Same rules as createTurfSchema on the server.
export const turfFormSchema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters").max(80),
    description: z.string().trim().min(20, "Description must be at least 20 characters").max(1000),
    area: z.string().trim().min(2, "Area is required").max(40),
    address: z.string().trim().min(5, "Address is required").max(200),
    sport: z.enum(["FOOTBALL", "CRICKET", "BADMINTON"]),
    pricePerHour: z.number({ error: "Enter a price" }).int().min(500, "Minimum price is 500 BDT").max(20000),
    openHour: z.number().int().min(0).max(23),
    closeHour: z.number().int().min(1).max(24),
    images: z.array(z.url("Each image must be a valid URL")).min(1, "Add at least one image").max(5),
  })
  .refine((values) => values.closeHour > values.openHour, {
    message: "Closing hour must be after opening hour",
    path: ["closeHour"],
  });

export type TurfFormValues = z.infer<typeof turfFormSchema>;
