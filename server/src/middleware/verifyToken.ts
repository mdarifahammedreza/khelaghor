import type { NextFunction, Request, Response } from 'express';

import { HttpError } from '../lib/http-error';
import { verifyJwt, type TokenPayload } from '../lib/jwt';
import { prisma } from '../lib/prisma';

export const verifyToken = async (req: Request, _res: Response, next: NextFunction) => {
  const token: string | undefined = req.cookies?.token;
  if (!token) throw new HttpError(401, 'Please log in');

  let payload: TokenPayload;
  try {
    payload = verifyJwt(token);
  } catch {
    throw new HttpError(401, 'Session expired, please log in again');
  }

  // Load the user again: role or block status may have changed after the token was issued.
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new HttpError(401, 'Please log in');
  if (user.isBlocked) throw new HttpError(403, 'Your account is blocked');

  req.user = { id: user.id, role: user.role, name: user.name, email: user.email };
  next();
};
