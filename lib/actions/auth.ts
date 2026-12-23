'use server';

import { redirect } from 'next/navigation';
import { UnauthenticatedError } from '@/lib/api/errors';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { loginSchema } from '@/lib/auth/schema';
import { destroySession, establishSession } from '@/lib/auth/session';
import type { LoginActionResult } from '@/lib/auth/types';
import { authenticateUser } from '@/lib/data/auth';

export async function loginAction(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse({ email: input.email, password: input.password });
  if (!parsed.success) {
    const fieldErrors: Partial<Record<'email' | 'password', string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === 'email' || key === 'password') && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      message: 'Please fix the highlighted fields.',
      fieldErrors,
    };
  }

  let user;
  try {
    user = await authenticateUser(parsed.data.email, parsed.data.password);
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return { ok: false, message: 'Invalid email or password.' };
    }
    console.error('[auth] Login failed', error);
    return {
      ok: false,
      message: 'We could not sign you in right now. Please try again.',
    };
  }

  await establishSession(user);
  redirect(sanitizeNextPath(input.next));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}
