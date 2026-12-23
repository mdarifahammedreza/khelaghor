import { createHash } from 'node:crypto';

import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { addDays, todayInDhaka } from '../src/lib/time';
import * as sslcommerz from '../src/modules/payments/sslcommerz';
import { loginAs } from './helpers';

// Keep the real hash check, fake only the two network calls to SSLCommerz.
vi.mock('../src/modules/payments/sslcommerz', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/sslcommerz')>();
  return { ...real, initSession: vi.fn(), validatePayment: vi.fn() };
});

const md5 = (text: string) => createHash('md5').update(text).digest('hex');

// Builds a callback body signed the way SSLCommerz signs it.
const signed = (fields: Record<string, string>) => {
  const withPass: Record<string, string> = { ...fields, store_passwd: md5(process.env.SSLC_STORE_PASS ?? '') };
  const data = Object.keys(withPass)
    .sort()
    .map((key) => `${key}=${withPass[key]}`)
    .join('&');
  return { ...fields, verify_key: Object.keys(fields).join(','), verify_sign: md5(data) };
};

// Book a fresh slot and start a payment for it.
const startPayment = async (startHour: number) => {
  const player = await loginAs('PLAYER');
  const turf = await prisma.turf.findFirstOrThrow({ where: { name: 'Mirpur Kick Off Arena' } });
  const booking = await player.post('/api/bookings').send({ turfId: turf.id, date: addDays(todayInDhaka(), 12), startHour });
  const init = await player.post(`/api/payments/init/${booking.body.data.id}`);
  const payment = await prisma.payment.findFirstOrThrow({ where: { bookingId: booking.body.data.id } });
  return { player, booking: booking.body.data, init, payment };
};

const validation = (tranId: string, valId: string, amount: string) => ({
  status: 'VALID',
  tran_id: tranId,
  val_id: valId,
  amount,
  currency: 'BDT',
  bank_tran_id: 'BANK1',
  risk_level: '0',
});

beforeEach(() => {
  vi.mocked(sslcommerz.initSession).mockResolvedValue({ gatewayUrl: 'https://sandbox.example/pay', sessionKey: 'S1' });
  vi.mocked(sslcommerz.validatePayment).mockReset();
});

describe('POST /api/payments/init/:bookingId', () => {
  it('returns the gateway url and stores an attempt with the amount from the DB', async () => {
    const { init, payment, booking } = await startPayment(12);

    expect(init.status).toBe(200);
    expect(init.body.data.url).toBe('https://sandbox.example/pay');
    expect(payment.status).toBe('INITIATED');
    expect(payment.amount).toBe(booking.amount);
  });

  it("does not let another player pay someone else's booking", async () => {
    const { booking } = await startPayment(13);
    const other = await loginAs('PLAYER2');

    const res = await other.post(`/api/payments/init/${booking.id}`);
    expect(res.status).toBe(403);
  });
});

describe('payment callbacks', () => {
  it('ignores a success post with a wrong hash', async () => {
    const { payment, booking } = await startPayment(14);
    const body = { ...signed({ tran_id: payment.tranId, val_id: 'V1', status: 'VALID' }), verify_sign: 'forged' };

    const res = await request(app).post('/api/payments/success').type('form').send(body);
    const after = await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } });

    expect(res.status).toBe(303);
    expect(res.headers.location).toContain('/payment/fail');
    expect(after.status).toBe('PENDING');
    expect(sslcommerz.validatePayment).not.toHaveBeenCalled();
  });

  it('marks the booking PAID once, even if success and IPN both arrive', async () => {
    const { payment, booking } = await startPayment(15);
    vi.mocked(sslcommerz.validatePayment).mockResolvedValue(validation(payment.tranId, 'V2', `${payment.amount}.00`));
    const body = signed({ tran_id: payment.tranId, val_id: 'V2', status: 'VALID' });

    const success = await request(app).post('/api/payments/success').type('form').send(body);
    const ipn = await request(app).post('/api/payments/ipn').type('form').send(body);
    const after = await prisma.booking.findUniqueOrThrow({ where: { id: booking.id }, include: { payments: true } });

    expect(success.headers.location).toContain(`/payment/success?booking=${booking.id}`);
    expect(ipn.status).toBe(200);
    expect(after.status).toBe('PAID');
    expect(after.payments[0].status).toBe('VALID');
    expect(after.payments[0].bankTranId).toBe('BANK1');
  });

  it('does not mark paid when the validated amount is different', async () => {
    const { payment, booking } = await startPayment(16);
    vi.mocked(sslcommerz.validatePayment).mockResolvedValue(validation(payment.tranId, 'V3', '10.00'));
    const body = signed({ tran_id: payment.tranId, val_id: 'V3', status: 'VALID' });

    const res = await request(app).post('/api/payments/success').type('form').send(body);
    const after = await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } });

    expect(res.headers.location).toContain('/payment/fail');
    expect(after.status).toBe('PENDING');
  });

  it('marks a failed attempt FAILED and lets the player try again', async () => {
    const { player, payment, booking } = await startPayment(17);
    const body = signed({ tran_id: payment.tranId, status: 'FAILED' });

    const res = await request(app).post('/api/payments/fail').type('form').send(body);
    const retry = await player.post(`/api/payments/init/${booking.id}`);
    const attempts = await prisma.payment.findMany({ where: { bookingId: booking.id }, orderBy: { createdAt: 'asc' } });

    expect(res.headers.location).toContain('/payment/fail');
    expect(retry.status).toBe(200);
    expect(attempts.map((attempt) => attempt.status)).toEqual(['FAILED', 'INITIATED']);
  });
});
