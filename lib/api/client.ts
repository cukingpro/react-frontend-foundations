import 'server-only';
import { env } from '@/lib/env';
import {
  ForbiddenError,
  NotFoundError,
  SystemError,
  UnauthenticatedError,
  ValidationError,
} from './errors';

type QueryValue = string | number | boolean | undefined | null;

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractErrorPayload(payload: unknown): {
  message: string;
  fieldErrors?: Record<string, string>;
} {
  if (!isRecord(payload) || !isRecord(payload.error)) {
    return { message: '' };
  }
  const error = payload.error;
  const message = typeof error.message === 'string' ? error.message : '';
  const fieldErrors: Record<string, string> = {};
  if (isRecord(error.fieldErrors)) {
    for (const [key, value] of Object.entries(error.fieldErrors)) {
      if (typeof value === 'string') fieldErrors[key] = value;
    }
  }
  return Object.keys(fieldErrors).length > 0 ? { message, fieldErrors } : { message };
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const base = env.API_BASE_URL.endsWith('/') ? env.API_BASE_URL : `${env.API_BASE_URL}/`;
  const url = new URL(path.replace(/^\//, ''), base);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `Bearer ${env.API_TOKEN}`,
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
      signal: options.signal ?? AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error('[api] Network failure while calling', path, error);
    throw new SystemError('The flight service is unavailable. Please try again.');
  }

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const { message, fieldErrors } = extractErrorPayload(payload);
    if (response.status === 401) {
      throw new UnauthenticatedError(message || undefined);
    }
    if (response.status === 403) {
      throw new ForbiddenError(message || undefined);
    }
    if (response.status === 404) {
      throw new NotFoundError(message || undefined);
    }
    if (response.status === 409 || response.status === 422) {
      throw new ValidationError(message || 'Please check the highlighted fields.', fieldErrors);
    }
    console.error('[api] Backend responded with', response.status, path, message);
    throw new SystemError('Something went wrong while loading flight data. Please try again.');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch (error) {
    console.error('[api] Invalid JSON response from', path, error);
    throw new SystemError('The flight service returned an invalid response. Please try again.');
  }
}
