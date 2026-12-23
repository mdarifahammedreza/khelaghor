import { createHash, timingSafeEqual } from 'node:crypto';

import { env } from '../../config/env';

// Everything that talks to SSLCommerz lives in this file. The rest of the app never sees
// store_id / store_passwd, and never trusts what the browser posts back without these checks.

const BASE_URL = env.SSLC_IS_LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';
const TIMEOUT_MS = 30_000;

const md5 = (text: string) => createHash('md5').update(text).digest('hex');

// Taka is stored as a whole number; SSLCommerz wants a string with 2 decimals.
const toAmountString = (taka: number) => taka.toFixed(2);

type InitInput = {
  tranId: string;
  amount: number;
  productName: string;
  customer: { name: string; email: string };
};

type InitResult = { gatewayUrl: string; sessionKey: string };

// Step 1: create a payment session. Returns the hosted payment page URL.
export const initSession = async (input: InitInput): Promise<InitResult> => {
  const callback = `${env.SERVER_URL}/api/payments`;
  const form = new URLSearchParams({
    store_id: env.SSLC_STORE_ID,
    store_passwd: env.SSLC_STORE_PASS,
    total_amount: toAmountString(input.amount),
    currency: 'BDT',
    tran_id: input.tranId,
    success_url: `${callback}/success`,
    fail_url: `${callback}/fail`,
    cancel_url: `${callback}/cancel`,
    ipn_url: `${callback}/ipn`,
    product_name: input.productName,
    product_category: 'Turf booking',
    product_profile: 'non-physical-goods',
    shipping_method: 'NO',
    cus_name: input.customer.name,
    cus_email: input.customer.email,
    cus_add1: 'Dhaka',
    cus_city: 'Dhaka',
    cus_postcode: '1000',
    cus_country: 'Bangladesh',
    // We don't collect phone numbers yet; SSLCommerz requires the field.
    cus_phone: '01700000000',
  });

  const res = await fetch(`${BASE_URL}/gwprocess/v4/api.php`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = (await res.json()) as { status?: string; failedreason?: string; GatewayPageURL?: string; sessionkey?: string };

  if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
    throw new Error(`SSLCommerz session failed: ${data.failedreason ?? 'unknown reason'}`);
  }
  return { gatewayUrl: data.GatewayPageURL, sessionKey: data.sessionkey ?? '' };
};

// Step 2: check the verify_sign hash on a callback / IPN body.
// SSLCommerz lists the signed field names in verify_key. We rebuild the string the same way
// (fields + md5 of our password, sorted by name, joined with &) and compare the md5.
export const isValidHash = (body: Record<string, unknown>) => {
  const verifySign = typeof body.verify_sign === 'string' ? body.verify_sign : '';
  const verifyKey = typeof body.verify_key === 'string' ? body.verify_key : '';
  if (!verifySign || !verifyKey) return false;

  const fields: Record<string, string> = {};
  for (const key of verifyKey.split(',')) {
    if (key in body) fields[key] = String(body[key]);
  }
  fields.store_passwd = md5(env.SSLC_STORE_PASS);

  const signed = Object.keys(fields)
    .sort()
    .map((key) => `${key}=${fields[key]}`)
    .join('&');

  const expected = Buffer.from(md5(signed));
  const received = Buffer.from(verifySign);
  // timingSafeEqual needs equal lengths; comparing in constant time avoids leaking the hash.
  return expected.length === received.length && timingSafeEqual(expected, received);
};

export type ValidationResult = {
  status: string;
  tran_id: string;
  val_id: string;
  amount: string;
  currency: string;
  bank_tran_id?: string;
  risk_level?: string;
  risk_title?: string;
};

// Step 3: ask SSLCommerz directly whether this val_id is a real, successful payment.
// This is the only thing that can mark a booking as paid.
export const validatePayment = async (valId: string): Promise<ValidationResult> => {
  const query = new URLSearchParams({
    val_id: valId,
    store_id: env.SSLC_STORE_ID,
    store_passwd: env.SSLC_STORE_PASS,
    format: 'json',
  });
  const res = await fetch(`${BASE_URL}/validator/api/validationserverAPI.php?${query}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`SSLCommerz validation returned HTTP ${res.status}`);
  return (await res.json()) as ValidationResult;
};

// Compare "1500.00" with 1500 exactly, in paisa, so 1499.50 never passes.
export const isSameAmount = (gatewayAmount: string, taka: number) =>
  Math.round(Number(gatewayAmount) * 100) === taka * 100;
