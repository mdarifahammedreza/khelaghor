import type { Prisma, Role } from '@prisma/client';

import { prisma } from '../../lib/prisma';
import { addDays, fromDbDate, todayInDhaka, toDbDate } from '../../lib/time';

// One shape for every role, so the client renders all three dashboards with the same components.
type StatCard = { label: string; value: number; format: 'number' | 'currency' };
type Stats = {
  role: Role;
  cards: StatCard[];
  seriesLabel: string;
  series: { date: string; value: number }[];
  breakdownLabel: string;
  breakdown: { name: string; value: number }[];
};

// Booking statuses that mean "the player paid" (used for revenue).
const PAID_STATUSES = ['PAID', 'APPROVED', 'COMPLETED'] as const;

// The last 7 days as "YYYY-MM-DD", oldest first.
const lastSevenDays = () => {
  const today = todayInDhaka();
  return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => addDays(today, -daysAgo));
};

// Turn grouped rows into a 7-day series, with 0 for days that have no bookings.
const toSeries = (rows: { date: Date; value: number }[]) => {
  const byDay = new Map(rows.map((row) => [fromDbDate(row.date), row.value]));
  return lastSevenDays().map((date) => ({ date, value: byDay.get(date) ?? 0 }));
};

const statusBreakdown = async (where: Prisma.BookingWhereInput) => {
  const rows = await prisma.booking.groupBy({ by: ['status'], where, _count: { _all: true }, orderBy: { status: 'asc' } });
  return rows.map((row) => ({ name: row.status, value: row._count._all }));
};

const playerStats = async (playerId: string): Promise<Stats> => {
  const today = toDbDate(todayInDhaka());
  const [total, upcoming, spent] = await prisma.$transaction([
    prisma.booking.count({ where: { playerId } }),
    prisma.booking.count({ where: { playerId, status: { in: ['PAID', 'APPROVED'] }, date: { gte: today } } }),
    prisma.payment.aggregate({ where: { status: 'VALID', booking: { playerId } }, _sum: { amount: true } }),
  ]);
  const days = await prisma.booking.groupBy({
    by: ['date'],
    where: { playerId, status: { not: 'CANCELLED' }, date: { gte: toDbDate(lastSevenDays()[0]), lte: today } },
    _count: { _all: true },
    orderBy: { date: 'asc' },
  });

  return {
    role: 'PLAYER',
    cards: [
      { label: 'Total bookings', value: total, format: 'number' },
      { label: 'Upcoming games', value: upcoming, format: 'number' },
      { label: 'Total spent', value: spent._sum.amount ?? 0, format: 'currency' },
    ],
    seriesLabel: 'My games in the last 7 days',
    series: toSeries(days.map((row) => ({ date: row.date, value: row._count._all }))),
    breakdownLabel: 'My bookings by status',
    breakdown: await statusBreakdown({ playerId }),
  };
};

const ownerStats = async (ownerId: string): Promise<Stats> => {
  const onMyTurfs = { turf: { ownerId } };
  const monthStart = toDbDate(`${todayInDhaka().slice(0, 7)}-01`);
  const [turfCount, bookingsThisMonth, waitingApproval, revenue] = await prisma.$transaction([
    prisma.turf.count({ where: { ownerId } }),
    prisma.booking.count({ where: { ...onMyTurfs, status: { not: 'CANCELLED' }, date: { gte: monthStart } } }),
    prisma.booking.count({ where: { ...onMyTurfs, status: 'PAID' } }),
    prisma.payment.aggregate({ where: { status: 'VALID', booking: onMyTurfs }, _sum: { amount: true } }),
  ]);
  const days = await prisma.booking.groupBy({
    by: ['date'],
    where: { ...onMyTurfs, status: { not: 'CANCELLED' }, date: { gte: toDbDate(lastSevenDays()[0]), lte: toDbDate(todayInDhaka()) } },
    _count: { _all: true },
    orderBy: { date: 'asc' },
  });

  return {
    role: 'OWNER',
    cards: [
      { label: 'My turfs', value: turfCount, format: 'number' },
      { label: 'Bookings this month', value: bookingsThisMonth, format: 'number' },
      { label: 'Waiting for approval', value: waitingApproval, format: 'number' },
      { label: 'Revenue', value: revenue._sum.amount ?? 0, format: 'currency' },
    ],
    seriesLabel: 'Bookings in the last 7 days',
    series: toSeries(days.map((row) => ({ date: row.date, value: row._count._all }))),
    breakdownLabel: 'Bookings by status',
    breakdown: await statusBreakdown(onMyTurfs),
  };
};

const adminStats = async (): Promise<Stats> => {
  const [users, turfs, bookings, revenue] = await prisma.$transaction([
    prisma.user.count(),
    prisma.turf.count(),
    prisma.booking.count(),
    prisma.payment.aggregate({ where: { status: 'VALID' }, _sum: { amount: true } }),
  ]);
  const days = await prisma.booking.groupBy({
    by: ['date'],
    where: { status: { in: [...PAID_STATUSES] }, date: { gte: toDbDate(lastSevenDays()[0]), lte: toDbDate(todayInDhaka()) } },
    _sum: { amount: true },
    orderBy: { date: 'asc' },
  });
  const usersByRole = await prisma.user.groupBy({ by: ['role'], _count: { _all: true }, orderBy: { role: 'asc' } });

  return {
    role: 'ADMIN',
    cards: [
      { label: 'Users', value: users, format: 'number' },
      { label: 'Turfs', value: turfs, format: 'number' },
      { label: 'Bookings', value: bookings, format: 'number' },
      { label: 'Total revenue', value: revenue._sum.amount ?? 0, format: 'currency' },
    ],
    seriesLabel: 'Paid booking value in the last 7 days (BDT)',
    series: toSeries(days.map((row) => ({ date: row.date, value: row._sum.amount ?? 0 }))),
    breakdownLabel: 'Users by role',
    breakdown: usersByRole.map((row) => ({ name: row.role, value: row._count._all })),
  };
};

export const getStats = async (user: { id: string; role: Role }) => {
  if (user.role === 'PLAYER') return playerStats(user.id);
  if (user.role === 'OWNER') return ownerStats(user.id);
  return adminStats();
};
