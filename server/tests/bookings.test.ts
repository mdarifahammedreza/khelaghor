import { describe, expect, it } from 'vitest';

import { prisma } from '../src/lib/prisma';
import { addDays, todayInDhaka } from '../src/lib/time';
import { loginAs } from './helpers';

// A slot far enough ahead that the seed never uses it.
const freeSlot = async (startHour: number) => {
  const turf = await prisma.turf.findFirstOrThrow({ where: { name: 'Mirpur Kick Off Arena' } });
  return { turfId: turf.id, date: addDays(todayInDhaka(), 10), startHour };
};

describe('POST /api/bookings', () => {
  it('lets only one of two parallel requests book the same slot', async () => {
    const player1 = await loginAs('PLAYER');
    const player2 = await loginAs('PLAYER2');
    const slot = await freeSlot(10);

    const [first, second] = await Promise.all([
      player1.post('/api/bookings').send(slot),
      player2.post('/api/bookings').send(slot),
    ]);

    const statuses = [first.status, second.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('takes the amount from the turf, not from the request', async () => {
    const player = await loginAs('PLAYER');
    const slot = await freeSlot(11);

    const res = await player.post('/api/bookings').send({ ...slot, amount: 1, status: 'PAID' });

    expect(res.status).toBe(201);
    expect(res.body.data.amount).toBe(2000);
    expect(res.body.data.status).toBe('PENDING');
  });

  it('frees the slot again when the 15 minute hold has expired', async () => {
    const player = await loginAs('PLAYER');
    const slot = await freeSlot(12);
    const created = await player.post('/api/bookings').send(slot);
    await prisma.booking.update({ where: { id: created.body.data.id }, data: { holdUntil: new Date(Date.now() - 1000) } });

    const again = await player.post('/api/bookings').send(slot);

    expect(again.status).toBe(201);
  });
});

describe('booking status transitions', () => {
  it('does not let a player cancel a PAID booking', async () => {
    const player = await loginAs('PLAYER');
    const paid = await prisma.booking.findFirstOrThrow({ where: { status: 'PAID', player: { email: 'player@khelaghor.dev' } } });

    const res = await player.patch(`/api/bookings/${paid.id}/cancel`);

    expect(res.status).toBe(409);
  });

  it('does not let an owner complete a slot that has not ended yet', async () => {
    const owner = await loginAs('OWNER');
    const approvedFuture = await prisma.booking.findFirstOrThrow({
      where: { status: 'APPROVED', turf: { owner: { email: 'owner@khelaghor.dev' } }, date: { gt: new Date() } },
    });

    const res = await owner.patch(`/api/owner/bookings/${approvedFuture.id}/status`).send({ status: 'COMPLETED' });

    expect(res.status).toBe(409);
  });

  it('does not let an owner change a booking on another owner\'s turf', async () => {
    const owner2 = await loginAs('OWNER2');
    const booking = await prisma.booking.findFirstOrThrow({
      where: { status: 'PAID', turf: { owner: { email: 'owner@khelaghor.dev' } } },
    });

    const res = await owner2.patch(`/api/owner/bookings/${booking.id}/status`).send({ status: 'APPROVED' });

    expect(res.status).toBe(403);
  });

  it('lets the turf owner approve a PAID booking', async () => {
    const owner = await loginAs('OWNER');
    const booking = await prisma.booking.findFirstOrThrow({
      where: { status: 'PAID', turf: { owner: { email: 'owner@khelaghor.dev' } } },
    });

    const res = await owner.patch(`/api/owner/bookings/${booking.id}/status`).send({ status: 'APPROVED' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('APPROVED');
  });
});
