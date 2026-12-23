import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: 'Email is required' })
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { error: 'Enter a valid email address' }),
  password: z.string().min(6, { error: 'Password must be at least 6 characters' }),
});

export type LoginInput = z.infer<typeof loginSchema>;
