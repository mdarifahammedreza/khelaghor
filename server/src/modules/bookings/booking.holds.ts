import { prisma } from '../../lib/prisma';

// A PENDING booking holds its slot for 15 minutes while the player pays.
// When the time is over we cancel it, so the slot becomes free again (the unique index ignores CANCELLED).
// Called before listing slots and before creating a booking, so no background job is needed.
export const releaseExpiredHolds = async () => {
  await prisma.booking.updateMany({
    where: { status: 'PENDING', holdUntil: { lt: new Date() } },
    data: { status: 'CANCELLED' },
  });
};
