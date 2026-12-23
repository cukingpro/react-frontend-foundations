import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '@/lib/env';
import { isRole, type Role } from './permissions';

export const SESSION_COOKIE_NAME = 'sq_flight_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

export interface SessionPayload extends SessionUser {
  exp: number;
}

function sign(encodedPayload: string): string {
  return createHmac('sha256', env.SESSION_SECRET).update(encodedPayload).digest('base64url');
}

export function createSessionToken(user: SessionUser, now = Date.now()): string {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string, now = Date.now()): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  const suppliedBuffer = Buffer.from(signature, 'utf8');
  const expectedBuffer = Buffer.from(expected, 'utf8');
  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.userId !== 'string' ||
      typeof record.email !== 'string' ||
      typeof record.name !== 'string' ||
      !isRole(record.role) ||
      typeof record.exp !== 'number'
    ) {
      return null;
    }
    if (record.exp <= Math.floor(now / 1000)) return null;

    return {
      userId: record.userId,
      email: record.email,
      name: record.name,
      role: record.role,
      exp: record.exp,
    };
  } catch {
    return null;
  }
}
