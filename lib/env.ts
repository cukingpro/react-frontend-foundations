import { z } from 'zod';

const envSchema = z.object({
  API_BASE_URL: z.url({ error: 'API_BASE_URL must be a valid URL' }),
  API_TOKEN: z.string().min(1, { error: 'API_TOKEN is required' }),
  SESSION_SECRET: z
    .string()
    .min(32, { error: 'SESSION_SECRET must be at least 32 characters long' }),
  MOCK_API_PORT: z
    .string()
    .regex(/^\d+$/, { error: 'MOCK_API_PORT must be a numeric port' })
    .optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const summary = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid server environment configuration. ${summary}`);
}

export const env = parsedEnv.data;
