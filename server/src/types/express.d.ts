import type { Role } from '@prisma/client';

// Tell TypeScript about the extra fields our middleware puts on `req`.
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: Role; name: string; email: string };
      validatedQuery?: unknown;
    }
  }
}

export {};
