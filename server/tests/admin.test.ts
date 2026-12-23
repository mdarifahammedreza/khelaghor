import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { loginAs, TEST_ACCOUNTS } from './helpers';

describe('admin routes', () => {
  it('returns 403 when a player calls an admin route with a valid token', async () => {
    const player = await loginAs('PLAYER');
    const res = await player.get('/api/admin/users');
    expect(res.status).toBe(403);
  });

  it('lists users for an admin with pagination meta', async () => {
    const admin = await loginAs('ADMIN');
    const res = await admin.get('/api/admin/users?role=PLAYER&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(3);
    expect(res.body.data[0].passwordHash).toBeUndefined();
  });

  it('blocks a user, who then cannot log in, and unblocks again', async () => {
    const admin = await loginAs('ADMIN');
    const target = await prisma.user.findUniqueOrThrow({ where: { email: TEST_ACCOUNTS.PLAYER2.email } });

    const block = await admin.patch(`/api/admin/users/${target.id}/block`).send({ isBlocked: true });
    const login = await request(app).post('/api/auth/login').send(TEST_ACCOUNTS.PLAYER2);
    await admin.patch(`/api/admin/users/${target.id}/block`).send({ isBlocked: false });

    expect(block.status).toBe(200);
    expect(login.status).toBe(403);
  });

  it('does not let an admin block or demote himself', async () => {
    const admin = await loginAs('ADMIN');
    const me = await admin.get('/api/auth/me');

    const block = await admin.patch(`/api/admin/users/${me.body.data.id}/block`).send({ isBlocked: true });
    const demote = await admin.patch(`/api/admin/users/${me.body.data.id}/role`).send({ role: 'PLAYER' });

    expect(block.status).toBe(409);
    expect(demote.status).toBe(409);
  });
});

describe('PATCH /api/users/me', () => {
  it('updates the name but ignores a role sent in the body', async () => {
    const player = await loginAs('PLAYER');
    const res = await player.patch('/api/users/me').send({ name: 'Tanvir A.', role: 'ADMIN' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Tanvir A.');
    expect(res.body.data.role).toBe('PLAYER');
  });
});

describe('GET /api/stats', () => {
  it('returns owner stats with cards and a 7 day series', async () => {
    const owner = await loginAs('OWNER');
    const res = await owner.get('/api/stats');

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('OWNER');
    expect(res.body.data.series).toHaveLength(7);
    expect(res.body.data.cards.length).toBeGreaterThan(0);
  });
});
