import type { Prisma, Role } from '@prisma/client';

import { HttpError } from '../../lib/http-error';
import { buildMeta, parsePage } from '../../lib/pagination';
import { prisma } from '../../lib/prisma';
import { releaseExpiredHolds } from '../bookings/booking.holds';
import { publicUserSelect } from '../users/users.select';
import type { ListAdminBookingsQuery, ListAdminTurfsQuery, ListPaymentsQuery, ListUsersQuery } from './admin.schema';

export const listUsers = async (query: ListUsersQuery) => {
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.UserWhereInput = { role: query.role };
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  const [data, total] = await prisma.$transaction([
    prisma.user.findMany({ where, select: publicUserSelect, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.user.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

// An admin can't demote or block himself, so the site never ends up with no admin.
const assertNotSelf = (adminId: string, userId: string, action: string) => {
  if (adminId === userId) throw new HttpError(409, `You cannot ${action} your own account`);
};

export const changeRole = async (adminId: string, userId: string, role: Role) => {
  assertNotSelf(adminId, userId, 'change the role of');
  return prisma.user.update({ where: { id: userId }, data: { role }, select: publicUserSelect });
};

export const setBlocked = async (adminId: string, userId: string, isBlocked: boolean) => {
  assertNotSelf(adminId, userId, 'block');
  // verifyToken reads isBlocked on every request, so a blocked user is locked out at once.
  return prisma.user.update({ where: { id: userId }, data: { isBlocked }, select: publicUserSelect });
};

export const listAllTurfs = async (query: ListAdminTurfsQuery) => {
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.TurfWhereInput = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { area: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  const [data, total] = await prisma.$transaction([
    prisma.turf.findMany({
      where,
      include: { owner: { select: { id: true, name: true, email: true } }, _count: { select: { bookings: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.turf.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

export const setTurfActive = async (turfId: string, isActive: boolean) => {
  return prisma.turf.update({ where: { id: turfId }, data: { isActive } });
};

export const listAllBookings = async (query: ListAdminBookingsQuery) => {
  await releaseExpiredHolds();
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.BookingWhereInput = { status: query.status };
  const [data, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where,
      include: {
        turf: { select: { id: true, name: true, area: true, ownerId: true, images: true } },
        player: { select: { id: true, name: true, email: true } },
        payments: {
          select: { id: true, tranId: true, status: true, amount: true, paidAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: [{ date: 'desc' }, { startHour: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

export const listPayments = async (query: ListPaymentsQuery) => {
  const { page, limit, skip } = parsePage(query);
  const where: Prisma.PaymentWhereInput = { status: query.status };
  const [data, total] = await prisma.$transaction([
    prisma.payment.findMany({
      where,
      // `raw` holds the gateway response; the admin list doesn't need it.
      select: {
        id: true,
        tranId: true,
        valId: true,
        amount: true,
        status: true,
        paidAt: true,
        reviewNote: true,
        createdAt: true,
        booking: {
          select: {
            id: true,
            date: true,
            startHour: true,
            status: true,
            turf: { select: { name: true } },
            player: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.payment.count({ where }),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};
