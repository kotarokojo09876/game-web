import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().default('dev-only-insecure-secret-change-in-production'),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(86400),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  DATABASE_URL: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  AI_DAILY_QUOTA_PER_TEACHER: z.coerce.number().int().positive().default(50)
});

export type ServerEnv = z.infer<typeof EnvSchema>;

export function loadEnv(): ServerEnv {
  const parsed = EnvSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    JWT_SECRET: process.env.JWT_SECRET,
    SESSION_TTL_SECONDS: process.env.SESSION_TTL_SECONDS,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    AI_DAILY_QUOTA_PER_TEACHER: process.env.AI_DAILY_QUOTA_PER_TEACHER
  });

  if (
    parsed.NODE_ENV === 'production' &&
    parsed.JWT_SECRET === 'dev-only-insecure-secret-change-in-production'
  ) {
    throw new Error('JWT_SECRET must be explicitly configured in production.');
  }

  return parsed;
}
