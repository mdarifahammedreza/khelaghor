import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { loginAs } from './helpers';

const newTurf = {
  name: 'Test Arena',
  description: 'A test turf with good grass and bright lights',
  area: 'Banani',
  address: 'Road 11, Banani, Dhaka',
  sport: 'FOOTBALL',
  pricePerHour: 1600,
  openHour: 6,
  closeHour: 22,
  images: ['https://images.unsplash.com/photo-1574629810360-7efbbe195018'],
};

describe('GET /api/turfs', () => {
  it('filters, sorts and paginates on the server', async () => {
    const res = await request(app).get('/api/turfs?sport=FOOTBALL&sort=price_asc&page=2&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ page: 2, limit: 2, total: 5, totalPages: 3 });
    const prices = res.body.data.map((turf: { pricePerHour: number }) => turf.pricePerHour);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(res.body.data.every((turf: { sport: string }) => turf.sport === 'FOOTBALL')).toBe(true);
  });

  it('rejects a sort value that is not in the whitelist', async () => {
    const res = await request(app).get('/api/turfs?sort=passwordHash');
    expect(res.status).toBe(400);
  });
});

describe('turf ownership', () => {
  it('lets an owner create a turf and ignores ownerId from the body', async () => {
    const owner = await loginAs('OWNER');
    const res = await owner.post('/api/turfs').send({ ...newTurf, ownerId: 'someone-else' });

    expect(res.status).toBe(201);
    const me = await owner.get('/api/auth/me');
    expect(res.body.data.ownerId).toBe(me.body.data.id);
  });

  it('returns 403 when an owner edits another owner\'s turf', async () => {
    const owner2 = await loginAs('OWNER2');
    const turfOfOwner1 = await prisma.turf.findFirstOrThrow({ where: { owner: { email: 'owner@khelaghor.dev' } } });

    const res = await owner2.patch(`/api/turfs/${turfOfOwner1.id}`).send({ pricePerHour: 999 });

    expect(res.status).toBe(403);
  });

  it('returns 403 when a player tries to create a turf', async () => {
    const player = await loginAs('PLAYER');
    const res = await player.post('/api/turfs').send(newTurf);
    expect(res.status).toBe(403);
  });
});
