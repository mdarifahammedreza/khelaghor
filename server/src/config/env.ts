import 'dotenv/config';
import { z } from 'zod';

// Validate every env variable once at startup, so a missing secret crashes early with a clear message.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CLIENT_URL: z.string().url(),
  SERVER_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  SSLC_STORE_ID: z.string().min(1),
  SSLC_STORE_PASS: z.string().min(1),
  // z.coerce.boolean() would turn the string "false" into true, so compare the text instead.
  SSLC_IS_LIVE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
