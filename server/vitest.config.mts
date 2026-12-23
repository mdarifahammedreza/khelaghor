import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Tests use their own database settings from .env.test (see .env.test.example).
config({ path: '.env.test', quiet: true });

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/global-setup.ts'],
    // Test files share one database, so run them one after another.
    fileParallelism: false,
    testTimeout: 20000,
  },
});
