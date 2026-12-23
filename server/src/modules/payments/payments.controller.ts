import type { Request, Response } from 'express';

import { env } from '../../config/env';
import * as paymentsService from './payments.service';

export const init = async (req: Request, res: Response) => {
  const data = await paymentsService.initPayment(String(req.params.bookingId), req.user!.id);
  res.json({ data });
};

// 303 turns the gateway's POST into a normal GET of our client page.
const sendToResultPage = (res: Response, page: 'success' | 'fail' | 'cancel', bookingId: string | null) => {
  const query = bookingId ? `?booking=${encodeURIComponent(bookingId)}` : '';
  res.redirect(303, `${env.CLIENT_URL}/payment/${page}${query}`);
};

export const success = async (req: Request, res: Response) => {
  const result = await paymentsService.confirmPayment(req.body);
  // "pending" goes to the success page too: it reads the real status from the DB and says "verifying".
  sendToResultPage(res, result.outcome === 'failed' ? 'fail' : 'success', result.bookingId);
};

export const fail = async (req: Request, res: Response) => {
  const { bookingId } = await paymentsService.closePayment(req.body, 'FAILED');
  sendToResultPage(res, 'fail', bookingId);
};

export const cancel = async (req: Request, res: Response) => {
  const { bookingId } = await paymentsService.closePayment(req.body, 'CANCELLED');
  sendToResultPage(res, 'cancel', bookingId);
};

// IPN: SSLCommerz calls this server to server, so we answer with plain text, not a redirect.
export const ipn = async (req: Request, res: Response) => {
  const status = typeof req.body.status === 'string' ? req.body.status : '';
  if (status === 'VALID') {
    await paymentsService.confirmPayment(req.body);
  } else if (status === 'FAILED') {
    await paymentsService.closePayment(req.body, 'FAILED');
  } else {
    // CANCELLED, UNATTEMPTED and EXPIRED all mean the player didn't pay.
    await paymentsService.closePayment(req.body, 'CANCELLED');
  }
  res.type('text').send('OK');
};
