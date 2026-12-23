import { z } from 'zod';

export const idParam = z.object({ id: z.string().min(1) });

export const listTurfsQuery = z
  .object({
    search: z.string().trim().max(60).optional(),
    sport: z.enum(['FOOTBALL', 'CRICKET', 'BADMINTON']).optional(),
    area: z.string().trim().max(40).optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    // Only these sort values are allowed. We never pass a raw string from the URL to Prisma.
    sort: z.enum(['newest', 'price_asc', 'price_desc', 'name']).default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(9),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Min price must be less than or equal to max price',
    path: ['minPrice'],
  });

export const slotsQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
});

const turfFields = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(1000),
  area: z.string().trim().min(2).max(40),
  address: z.string().trim().min(5).max(200),
  sport: z.enum(['FOOTBALL', 'CRICKET', 'BADMINTON']),
  pricePerHour: z.coerce.number().int().min(500, 'Minimum price is 500 BDT').max(20000),
  openHour: z.coerce.number().int().min(0).max(23),
  closeHour: z.coerce.number().int().min(1).max(24),
  images: z.array(z.url('Each image must be a valid URL')).min(1, 'Add at least one image').max(5),
});

const hoursAreValid = (value: { openHour?: number; closeHour?: number }) => {
  if (value.openHour === undefined || value.closeHour === undefined) return true;
  return value.closeHour > value.openHour;
};
const hoursError = { message: 'Closing hour must be after opening hour', path: ['closeHour'] };

export const createTurfSchema = turfFields.refine(hoursAreValid, hoursError);

// For edit every field is optional. The owner can also hide the turf with isActive.
export const updateTurfSchema = turfFields
  .partial()
  .extend({ isActive: z.boolean().optional() })
  .refine(hoursAreValid, hoursError);

export type ListTurfsQuery = z.infer<typeof listTurfsQuery>;
export type CreateTurfInput = z.infer<typeof createTurfSchema>;
export type UpdateTurfInput = z.infer<typeof updateTurfSchema>;
