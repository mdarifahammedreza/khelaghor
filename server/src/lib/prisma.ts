import { PrismaClient } from '@prisma/client';

// One shared client for the whole app. Many clients would open too many database connections.
export const prisma = new PrismaClient();
