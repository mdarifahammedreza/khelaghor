import type { NextFunction, Request, Response } from 'express';

import { verifyJwt } from '../lib/jwt';
import { prisma } from '../lib/prisma';

// For public routes that show a little more to a logged-in user (e.g. an owner can open his hidden turf).
// Unlike verifyToken it never blocks the request: no or bad token just means "guest".
export const optionalToken = async (req: Request, _res: Response, next: NextFunction) => {
  const token: string | undefined = req.cookies?.token;
  if (!token) return next();

  try {
    const payload = verifyJwt(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (user && !user.isBlocked) {
      req.user = { id: user.id, role: user.role, name: user.name, email: user.email };
    }
  } catch {
    // Invalid token: continue as a guest.
  }
  next();
};
