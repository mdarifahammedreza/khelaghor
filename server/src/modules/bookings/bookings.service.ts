import { Prisma, type BookingStatus, type Role } from '@prisma/client';

import { HttpError } from '../../lib/http-error';
import { buildMeta, parsePage } from '../../lib/pagination';
import { prisma } from '../../lib/prisma';
import { addDays, currentHourInDhaka, slotEndTime, todayInDhaka, toDbDate } from '../../lib/time';
import { releaseExpiredHolds } from './booking.holds';
import { canTransition } from './booking.transitions';
import type { CreateBookingInput, ListBookingsQuery } from './bookings.schema';

const HOLD_MINUTES = 15;
const BOOKING_WINDOW_DAYS = 30;

type Actor = { id: string; role: Role };

// What every booking list returns: the turf (for name/area) and the payment (for payment status).
const bookingInclude = {
  turf: { select: { id: true, name: true, area: true, ownerId: true, images: true } },
  player: { select: { id: true, name: true, email: true } },
  // Newest attempt first, so payments[0] is the one to show.
  payments: {
    select: { id: true, tranId: true, status: true, amount: true, paidAt: true },
    orderBy: { createdAt: 'desc' },
  },
} satisfies Prisma.BookingInclude;

export const createBooking = async (playerId: string, input: CreateBookingInput) => {
  await releaseExpiredHolds();

  const turf = await prisma.turf.findUnique({ where: { id: input.turfId } });
  if (!turf || !turf.isActive) throw new HttpError(404, 'Turf not found');
  if (input.startHour < turf.openHour || input.startHour >= turf.closeHour) {
    throw new HttpError(400, 'The turf is closed at that hour');
  }

  const today = todayInDhaka();
  if (input.date < today || input.date > addDays(today, BOOKING_WINDOW_DAYS)) {
    throw new HttpError(400, `You can book from today up to ${BOOKING_WINDOW_DAYS} days ahead`);
  }
  if (input.date === today && input.startHour <= currentHourInDhaka()) {
    throw new HttpError(400, 'This slot has already started');
  }

  try {
    return await prisma.booking.create({
      data: {
        playerId,
        turfId: turf.id,
        date: toDbDate(input.date),
        startHour: input.startHour,
        // The price comes from the database, never from the request.
        amount: turf.pricePerHour,
        status: 'PENDING',
        holdUntil: new Date(Date.now() + HOLD_MINUTES * 60 * 1000),
      },
      include: bookingInclude,
    });
  } catch (error) {
    // The partial unique index (turfId, date, startHour WHERE status <> 'CANCELLED') rejected the insert.
    // This also covers two players clicking at the same moment: the database lets only one win.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'This slot is already booked');
    }
    throw error;
  }
};

export const listMyBookings = async (playerId: string, query: ListBookingsQuery) => {
  await releaseExpiredHolds();
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.BookingWhereInput = { playerId, status: query.status };

  const [data, total] = await prisma.$transaction([
    prisma.booking.findMany({ where, include: bookingInclude, orderBy: [{ date: 'desc' }, { startHour: 'desc' }], skip, take: limit }),
    prisma.booking.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

export const listOwnerBookings = async (ownerId: string, query: ListBookingsQuery) => {
  await releaseExpiredHolds();
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.BookingWhereInput = { turf: { ownerId }, status: query.status };

  const [data, total] = await prisma.$transaction([
    prisma.booking.findMany({ where, include: bookingInclude, orderBy: [{ date: 'desc' }, { startHour: 'desc' }], skip, take: limit }),
    prisma.booking.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

// Can this user see / act on this booking? Player: own booking. Owner: booking on his turf. Admin: any.
const canAccess = (actor: Actor, booking: { playerId: string; turf: { ownerId: string } }) => {
  if (actor.role === 'ADMIN') return true;
  if (actor.role === 'PLAYER') return booking.playerId === actor.id;
  return booking.turf.ownerId === actor.id;
};

export const getBooking = async (bookingId: string, actor: Actor) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (!canAccess(actor, booking)) throw new HttpError(403, 'This is not your booking');
  return booking;
};

// Every status change goes through here, so the rules live in one place.
export const changeStatus = async (bookingId: string, actor: Actor, nextStatus: BookingStatus) => {
  const booking = await getBooking(bookingId, actor);

  if (!canTransition(actor.role, booking.status, nextStatus)) {
    throw new HttpError(409, `Cannot change status from ${booking.status} to ${nextStatus}`);
  }
  if (nextStatus === 'COMPLETED' && slotEndTime(booking.date, booking.startHour) > new Date()) {
    throw new HttpError(409, 'You can mark it completed only after the slot has ended');
  }

  // Update only if the status is still what we checked. If someone changed it a moment ago, count is 0.
  const result = await prisma.booking.updateMany({
    where: { id: bookingId, status: booking.status },
    data: { status: nextStatus },
  });
  if (result.count === 0) throw new HttpError(409, 'The booking was changed by someone else. Please refresh.');

  return prisma.booking.findUniqueOrThrow({ where: { id: bookingId }, include: bookingInclude });
};

export const deleteMyBooking = async (bookingId: string, playerId: string) => {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (booking.playerId !== playerId) throw new HttpError(403, 'This is not your booking');
  // Paid history must stay for the owner and admin, so only unpaid bookings can be deleted.
  if (booking.status !== 'PENDING' && booking.status !== 'CANCELLED') {
    throw new HttpError(409, 'Only pending or cancelled bookings can be deleted');
  }
  // A cancelled booking may still have a successful payment (to be refunded); keep that record.
  const paid = await prisma.payment.count({ where: { bookingId, status: 'VALID' } });
  if (paid > 0) throw new HttpError(409, 'Bookings with a successful payment are kept for records');
  await prisma.booking.delete({ where: { id: bookingId } });
};
