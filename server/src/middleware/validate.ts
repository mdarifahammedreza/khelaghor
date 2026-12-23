import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type Schemas = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

// Checks the request against zod schemas. If parsing fails, zod throws a ZodError
// and the error handler sends 400 with the field errors.
export const validate = (schemas: Schemas) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (schemas.params) {
      schemas.params.parse(req.params);
    }
    if (schemas.body) {
      // parse() also removes unknown keys, so a client cannot sneak in `role` or `ownerId`.
      req.body = schemas.body.parse(req.body);
    }
    if (schemas.query) {
      // Express 5 makes req.query read-only, so the parsed query goes on req.validatedQuery.
      req.validatedQuery = schemas.query.parse(req.query);
    }
    next();
  };
};
