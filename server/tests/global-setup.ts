import { execSync } from 'node:child_process';

// Runs once before all tests: reset the test database to the seed data.
export default function setup() {
  const url = process.env.DATABASE_URL ?? '';
  const isLocal = url.includes('localhost') || url.includes('127.0.0.1');

  // The seed deletes every row. Never let that happen on the real (Neon) database by mistake.
  if (!isLocal && process.env.ALLOW_TEST_DB_RESET !== 'true') {
    throw new Error('Tests reset the database. Point DATABASE_URL to a local or test database (see .env.test.example).');
  }

  execSync('npx prisma migrate deploy', { stdio: 'ignore' });
  execSync('npx prisma db seed', { stdio: 'ignore' });
}
