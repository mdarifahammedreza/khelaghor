import { randomBytes } from 'node:crypto';

import type { Prisma } from '@prisma/client';

import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { releaseExpiredHolds } from '../bookings/booking.holds';
import * as sslcommerz from './sslcommerz';

// tran_id must be unique per attempt and at most 30 characters: "KG" + time + 4 random chars.
const newTranId = () => `KG${Date.now()}${randomBytes(2).toString('hex').toUpperCase()}`;

// Callback bodies are form fields; read one as a string without trusting its type.
type CallbackBody = Record<string, unknown>;
const field = (body: CallbackBody, name: string) => (typeof body[name] === 'string' ? (body[name] as string) : '');

export const initPayment = async (bookingId: string, playerId: string) => {
  await releaseExpiredHolds();
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { turf: { select: { name: true } }, player: { select: { name: true, email: true } } },
  });
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (booking.playerId !== playerId) throw new HttpError(403, 'This is not your booking');
  if (booking.status !== 'PENDING') throw new HttpError(409, 'This booking is not waiting for payment');
  if (!booking.holdUntil || booking.holdUntil <= new Date()) {
    throw new HttpError(409, 'Your 15 minute hold has expired. Please book the slot again');
  }

  // A new attempt every time, with the amount from the DB (never from the client).
  const payment = await prisma.payment.create({
    data: { bookingId, tranId: newTranId(), amount: booking.amount },
  });

  try {
    const session = await sslcommerz.initSession({
      tranId: payment.tranId,
      amount: payment.amount,
      productName: `${booking.turf.name} slot`,
      customer: booking.player,
    });
    await prisma.payment.update({ where: { id: payment.id }, data: { sessionKey: session.sessionKey } });
    return { url: session.gatewayUrl };
  } catch (error) {
    console.error('Payment init failed:', error instanceof Error ? error.message : error);
    await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
    throw new HttpError(502, 'Could not start the payment. Please try again');
  }
};

// What the result page should show: paid, not paid, or "still checking" when SSLCommerz didn't answer.
export type ConfirmResult = { outcome: 'paid' | 'failed' | 'pending'; bookingId: string | null };

// Called from both /success (browser) and /ipn (SSLCommerz server). Whichever arrives first
// marks the payment; the second one sees it already done.
export const confirmPayment = async (body: CallbackBody): Promise<ConfirmResult> => {
  if (!sslcommerz.isValidHash(body)) return { outcome: 'failed', bookingId: null };

  const payment = await prisma.payment.findUnique({ where: { tranId: field(body, 'tran_id') } });
  if (!payment) return { outcome: 'failed', bookingId: null };
  if (payment.status === 'VALID') return { outcome: 'paid', bookingId: payment.bookingId };

  // The posted body only tells us *which* payment to check. SSLCommerz itself says whether it was paid.
  const valId = field(body, 'val_id');
  let result: sslcommerz.ValidationResult;
  try {
    result = await sslcommerz.validatePayment(valId);
  } catch (error) {
    // A timeout is not a failure: the money may have been taken. Leave it INITIATED (IPN can still confirm it).
    console.error('Payment validation failed to respond:', error instanceof Error ? error.message : error);
    return { outcome: 'pending', bookingId: payment.bookingId };
  }
  const isPaid =
    (result.status === 'VALID' || result.status === 'VALIDATED') &&
    result.tran_id === payment.tranId &&
    result.val_id === valId &&
    result.currency === 'BDT' &&
    sslcommerz.isSameAmount(result.amount, payment.amount);

  if (!isPaid) {
    console.error(`Payment ${payment.tranId} did not pass validation (status ${result.status})`);
    return { outcome: 'failed', bookingId: payment.bookingId };
  }

  await markPaid(payment.id, payment.bookingId, valId, result);
  return { outcome: 'paid', bookingId: payment.bookingId };
};

const markPaid = async (paymentId: string, bookingId: string, valId: string, result: sslcommerz.ValidationResult) => {
  const isRisky = result.risk_level === '1';

  await prisma.$transaction(async (tx) => {
    // Only an INITIATED attempt can become VALID, so two callbacks can't both "win".
    const updated = await tx.payment.updateMany({
      where: { id: paymentId, status: 'INITIATED' },
      data: {
        status: 'VALID',
        valId,
        bankTranId: result.bank_tran_id ?? null,
        paidAt: new Date(),
        raw: result as unknown as Prisma.InputJsonValue,
        reviewNote: isRisky ? `SSLCommerz marked this payment high risk: ${result.risk_title ?? ''}` : null,
      },
    });
    if (updated.count === 0) return;

    const booking = await tx.booking.updateMany({
      where: { id: bookingId, status: 'PENDING' },
      data: { status: 'PAID' },
    });
    // Money arrived but the booking was already cancelled (e.g. the hold expired): admin must refund.
    if (booking.count === 0) {
      await tx.payment.update({
        where: { id: paymentId },
        data: { reviewNote: 'Paid after the booking was cancelled. Refund needed.' },
      });
    }
  });
};

// /fail, /cancel and IPN for unpaid statuses. The booking stays PENDING so the player can retry
// while the hold lasts. Only a correctly signed callback can change anything.
export const closePayment = async (body: CallbackBody, status: 'FAILED' | 'CANCELLED') => {
  if (!sslcommerz.isValidHash(body)) return { bookingId: null };

  const payment = await prisma.payment.findUnique({ where: { tranId: field(body, 'tran_id') } });
  if (!payment) return { bookingId: null };

  await prisma.payment.updateMany({ where: { id: payment.id, status: 'INITIATED' }, data: { status } });
  return { bookingId: payment.bookingId };
};
