import { z } from 'zod';

const pageFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const listUsersQuery = z.object({
  search: z.string().trim().max(60).optional(),
  role: z.enum(['PLAYER', 'OWNER', 'ADMIN']).optional(),
  ...pageFields,
});

export const listAdminTurfsQuery = z.object({
  search: z.string().trim().max(60).optional(),
  ...pageFields,
});

export const listAdminBookingsQuery = z.object({
  status: z.enum(['PENDING', 'PAID', 'APPROVED', 'COMPLETED', 'CANCELLED']).optional(),
  ...pageFields,
});

export const listPaymentsQuery = z.object({
  status: z.enum(['INITIATED', 'VALID', 'FAILED', 'CANCELLED']).optional(),
  ...pageFields,
});

export const changeRoleSchema = z.object({ role: z.enum(['PLAYER', 'OWNER', 'ADMIN']) });
export const blockSchema = z.object({ isBlocked: z.boolean() });
export const turfActiveSchema = z.object({ isActive: z.boolean() });

export type ListUsersQuery = z.infer<typeof listUsersQuery>;
export type ListAdminTurfsQuery = z.infer<typeof listAdminTurfsQuery>;
export type ListAdminBookingsQuery = z.infer<typeof listAdminBookingsQuery>;
export type ListPaymentsQuery = z.infer<typeof listPaymentsQuery>;
