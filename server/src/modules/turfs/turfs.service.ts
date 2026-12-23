import type { Prisma, Role } from '@prisma/client';

import { HttpError } from '../../lib/http-error';
import { buildMeta, parsePage } from '../../lib/pagination';
import { prisma } from '../../lib/prisma';
import { addDays, currentHourInDhaka, slotLabel, todayInDhaka, toDbDate } from '../../lib/time';
import { releaseExpiredHolds } from '../bookings/booking.holds';
import type { CreateTurfInput, ListTurfsQuery, UpdateTurfInput } from './turfs.schema';

const BOOKING_WINDOW_DAYS = 30;

const sortMap = {
  newest: { createdAt: 'desc' },
  price_asc: { pricePerHour: 'asc' },
  price_desc: { pricePerHour: 'desc' },
  name: { name: 'asc' },
} satisfies Record<ListTurfsQuery['sort'], Prisma.TurfOrderByWithRelationInput>;

const ownerSelect = { select: { id: true, name: true } } as const;

export const listTurfs = async (query: ListTurfsQuery) => {
  const { page, limit, skip } = parsePage(query);

  // Only add a filter when the user actually chose it.
  const where: Prisma.TurfWhereInput = { isActive: true };
  if (query.sport) where.sport = query.sport;
  if (query.area) where.area = { equals: query.area, mode: 'insensitive' };
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.pricePerHour = { gte: query.minPrice, lte: query.maxPrice };
  }
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { area: { contains: query.search, mode: 'insensitive' } },
      { address: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  // Same `where` for the rows and the count, in one transaction, so the total always matches.
  const [data, total] = await prisma.$transaction([
    prisma.turf.findMany({ where, orderBy: sortMap[query.sort], skip, take: limit, include: { owner: ownerSelect } }),
    prisma.turf.count({ where }),
  ]);

  return { data, meta: buildMeta(page, limit, total) };
};

export const listAreas = async () => {
  const rows = await prisma.turf.findMany({
    where: { isActive: true },
    distinct: ['area'],
    select: { area: true },
    orderBy: { area: 'asc' },
  });
  return rows.map((row) => row.area);
};

type Viewer = { id: string; role: Role } | undefined;

export const getTurfById = async (id: string, viewer: Viewer) => {
  const turf = await prisma.turf.findUnique({ where: { id }, include: { owner: ownerSelect } });
  if (!turf) throw new HttpError(404, 'Turf not found');

  // A hidden turf is visible only to its owner and to admins.
  const canSeeHidden = viewer && (viewer.role === 'ADMIN' || viewer.id === turf.ownerId);
  if (!turf.isActive && !canSeeHidden) throw new HttpError(404, 'Turf not found');

  return turf;
};

export const getSlots = async (turfId: string, date: string) => {
  const turf = await prisma.turf.findUnique({ where: { id: turfId } });
  if (!turf || !turf.isActive) throw new HttpError(404, 'Turf not found');

  const today = todayInDhaka();
  if (date < today || date > addDays(today, BOOKING_WINDOW_DAYS)) {
    throw new HttpError(400, `You can book from today up to ${BOOKING_WINDOW_DAYS} days ahead`);
  }

  await releaseExpiredHolds();

  const bookings = await prisma.booking.findMany({
    where: { turfId, date: toDbDate(date), status: { not: 'CANCELLED' } },
    select: { startHour: true },
  });
  const bookedHours = new Set(bookings.map((booking) => booking.startHour));
  const nowHour = currentHourInDhaka();

  const slots = [];
  for (let hour = turf.openHour; hour < turf.closeHour; hour++) {
    slots.push({
      startHour: hour,
      label: slotLabel(hour),
      isBooked: bookedHours.has(hour),
      // Today's slot that has already started can't be booked.
      isPast: date === today && hour <= nowHour,
    });
  }

  return { date, price: turf.pricePerHour, slots };
};

export const listOwnerTurfs = async (ownerId: string) => {
  return prisma.turf.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { bookings: true } } },
  });
};

export const createTurf = async (ownerId: string, input: CreateTurfInput) => {
  // ownerId comes from the logged-in user, never from the request body.
  return prisma.turf.create({ data: { ...input, ownerId } });
};

// Load the turf and make sure the logged-in owner owns it. Role check alone is not enough.
const findOwnTurf = async (turfId: string, ownerId: string) => {
  const turf = await prisma.turf.findUnique({ where: { id: turfId } });
  if (!turf) throw new HttpError(404, 'Turf not found');
  if (turf.ownerId !== ownerId) throw new HttpError(403, 'This is not your turf');
  return turf;
};

export const updateTurf = async (turfId: string, ownerId: string, input: UpdateTurfInput) => {
  const turf = await findOwnTurf(turfId, ownerId);

  const openHour = input.openHour ?? turf.openHour;
  const closeHour = input.closeHour ?? turf.closeHour;
  if (closeHour <= openHour) throw new HttpError(400, 'Closing hour must be after opening hour');

  return prisma.turf.update({ where: { id: turfId }, data: input });
};

export const deleteTurf = async (turfId: string, user: { id: string; role: Role }) => {
  if (user.role === 'ADMIN') {
    const turf = await prisma.turf.findUnique({ where: { id: turfId } });
    if (!turf) throw new HttpError(404, 'Turf not found');
  } else {
    await findOwnTurf(turfId, user.id);
  }

  // Players who already paid or are paying must not lose their slot.
  const activeUpcoming = await prisma.booking.count({
    where: {
      turfId,
      status: { in: ['PENDING', 'PAID', 'APPROVED'] },
      date: { gte: toDbDate(todayInDhaka()) },
    },
  });
  if (activeUpcoming > 0) {
    throw new HttpError(409, 'This turf has upcoming bookings. Hide it (set inactive) instead of deleting.');
  }

  // Delete children first (payments, bookings), then the turf, all or nothing.
  await prisma.$transaction([
    prisma.payment.deleteMany({ where: { booking: { turfId } } }),
    prisma.booking.deleteMany({ where: { turfId } }),
    prisma.turf.delete({ where: { id: turfId } }),
  ]);
};
