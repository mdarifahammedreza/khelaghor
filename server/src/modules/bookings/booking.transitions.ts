import type { BookingStatus } from '@prisma/client';

// Who can move a booking from which status to which status.
// SYSTEM is the server itself: payment validation (PENDING -> PAID) and hold expiry (PENDING -> CANCELLED).
export type Actor = 'PLAYER' | 'OWNER' | 'ADMIN' | 'SYSTEM';

export const allowedTransitions: Record<Actor, Partial<Record<BookingStatus, BookingStatus[]>>> = {
  PLAYER: { PENDING: ['CANCELLED'] },
  OWNER: { PAID: ['APPROVED', 'CANCELLED'], APPROVED: ['COMPLETED', 'CANCELLED'] },
  ADMIN: { PENDING: ['CANCELLED'], PAID: ['CANCELLED'], APPROVED: ['CANCELLED'] },
  SYSTEM: { PENDING: ['PAID', 'CANCELLED'] },
};

export const canTransition = (actor: Actor, from: BookingStatus, to: BookingStatus) => {
  const allowedTargets = allowedTransitions[actor][from] ?? [];
  return allowedTargets.includes(to);
};
