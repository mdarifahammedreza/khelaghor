import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';

import { env } from '../config/env';

// Only the user id and role go in the token. No email, no password hash.
export type TokenPayload = { sub: string; role: Role };

export const signToken = (payload: TokenPayload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

// jwt.verify checks the signature and expiry. jwt.decode would not, so we never use decode.
export const verifyJwt = (token: string) => {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
};

// httpOnly: JavaScript in the browser cannot read the cookie, so an XSS bug cannot steal the token.
// No `domain`: the cookie belongs to the Vercel domain, because the browser talks to the API through the Next.js rewrite.
export const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
