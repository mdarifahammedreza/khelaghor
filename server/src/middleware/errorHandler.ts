import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError, z } from 'zod';

import { HttpError } from '../lib/http-error';

// Express knows this is the error handler because it has 4 arguments, so `_next` must stay.
export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, errors: err.errors });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({ message: 'Validation failed', errors: z.flattenError(err).fieldErrors });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ message: 'Already exists' });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ message: 'Not found' });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};
