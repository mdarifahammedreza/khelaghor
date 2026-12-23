import { z } from 'zod';

export const createBookingSchema = z.object({
  turfId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  startHour: z.coerce.number().int().min(0).max(23),
});

const bookingStatus = z.enum(['PENDING', 'PAID', 'APPROVED', 'COMPLETED', 'CANCELLED']);

export const listBookingsQuery = z.object({
  status: bookingStatus.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// The owner can only ask for these. The transitions map decides if the move is allowed.
export const ownerStatusSchema = z.object({
  status: z.enum(['APPROVED', 'COMPLETED', 'CANCELLED']),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type ListBookingsQuery = z.infer<typeof listBookingsQuery>;
