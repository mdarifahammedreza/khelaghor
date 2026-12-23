// Used by Docker on every start. seed.ts deletes all rows before inserting demo data, so running it on
// every restart would wipe real bookings. This script seeds only when the database has no users yet.
import { execSync } from 'node:child_process';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log(`Database already has ${userCount} users, skipping seed.`);
    return;
  }
  console.log('Empty database, running seed...');
  execSync('npx prisma db seed', { stdio: 'inherit' });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
