import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { loginAs, TEST_ACCOUNTS } from './helpers';

describe('auth', () => {
  it('sets an httpOnly token cookie on login and never returns the token in the body', async () => {
    const res = await request(app).post('/api/auth/login').send(TEST_ACCOUNTS.PLAYER);

    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/token=.*HttpOnly/);
    expect(res.body.data.email).toBe('player@khelaghor.dev');
    expect(res.body.data.passwordHash).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain('token');
  });

  it('returns the same 401 message for a wrong password and an unknown email', async () => {
    const wrongPassword = await request(app).post('/api/auth/login').send({ email: 'player@khelaghor.dev', password: 'nope' });
    const unknownEmail = await request(app).post('/api/auth/login').send({ email: 'nobody@khelaghor.dev', password: 'nope' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('does not allow signing up as ADMIN', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Hacker', email: 'hacker@khelaghor.dev', password: 'Secret123A', role: 'ADMIN' });

    expect(res.status).toBe(400);
    expect(res.body.errors.role).toBeDefined();
  });

  it('returns 409 when the email is already registered', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Copy', email: 'player@khelaghor.dev', password: 'Secret123A' });

    expect(res.status).toBe(409);
  });
});

describe('verifyToken', () => {
  it('returns 401 without a cookie', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with a fake token', async () => {
    const res = await request(app).get('/api/auth/me').set('Cookie', 'token=fake.token.value');
    expect(res.status).toBe(401);
  });

  it('returns 403 for a blocked user even with a valid token', async () => {
    const agent = await loginAs('PLAYER2');
    await prisma.user.update({ where: { email: 'player2@khelaghor.dev' }, data: { isBlocked: true } });

    const res = await agent.get('/api/auth/me');

    expect(res.status).toBe(403);
    await prisma.user.update({ where: { email: 'player2@khelaghor.dev' }, data: { isBlocked: false } });
  });

  it('returns the current user with a valid cookie', async () => {
    const agent = await loginAs('OWNER');
    const res = await agent.get('/api/auth/me');

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('OWNER');
  });
});
