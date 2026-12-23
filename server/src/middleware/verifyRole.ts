import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';

import { HttpError } from '../lib/http-error';

// Always used after verifyToken. 401 = we don't know who you are, 403 = we know you but you are not allowed.
export const verifyRole = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new HttpError(401, 'Please log in');
    if (!roles.includes(req.user.role)) throw new HttpError(403, 'You do not have permission');
    next();
  };
};

export const verifyAdmin = verifyRole('ADMIN');
