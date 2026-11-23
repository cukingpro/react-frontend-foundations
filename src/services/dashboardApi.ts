const apiBase = (
  import.meta.env.VITE_DASHBOARD_API_URL || '/dashboard-api'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function rawApiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  if (!response.ok) {
    const body: {
      error?: { message?: string; fieldErrors?: Record<string, string> };
    } | null = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      body?.error?.message ?? `HTTP ${response.status}`,
      body?.error?.fieldErrors,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

let sessionVersion = 0;
let refreshVersion = 0;
let refreshPromise: Promise<boolean> | undefined;
let loggingOut = false;
let handleExpiry: () => void = () => {};
let handleForbidden: () => Promise<void> = () => Promise.resolve();

export function wireSessionExpiry(handler: () => void) {
  handleExpiry = handler;
}

export function wireForbidden(handler: () => Promise<void>) {
  handleForbidden = handler;
}

export function resetApiSession() {
  sessionVersion += 1;
  refreshPromise = undefined;
}

export async function endApiSession() {
  loggingOut = true;
  try {
    // Let a rotating refresh cookie settle before asking the server to revoke it.
    await refreshPromise;
    await rawApiRequest<void>('/auth/logout', { method: 'POST' });
  } finally {
    loggingOut = false;
  }
}

function refreshSession(version: number) {
  if (!refreshPromise) {
    const pending = rawApiRequest('/auth/refresh', { method: 'POST' })
      .then(() => {
        if (version !== sessionVersion) return false;
        refreshVersion += 1;
        return true;
      })
      .catch(() => false)
      .finally(() => {
        if (refreshPromise === pending) refreshPromise = undefined;
      });
    refreshPromise = pending;
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  notifyExpiry = true,
): Promise<T> {
  try {
    return await requestWithSession<T>(path, options, notifyExpiry);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403 && path !== '/me') {
      await handleForbidden().catch(() => {});
    }
    throw error;
  }
}

async function requestWithSession<T>(
  path: string,
  options: RequestInit,
  notifyExpiry: boolean,
): Promise<T> {
  const version = sessionVersion;
  const refreshAtStart = refreshVersion;
  const assertCurrent = () => {
    options.signal?.throwIfAborted();
    if (version !== sessionVersion)
      throw new DOMException('Session changed', 'AbortError');
  };
  try {
    const result = await rawApiRequest<T>(path, options);
    assertCurrent();
    return result;
  } catch (error) {
    assertCurrent();
    if (!(error instanceof ApiError) || error.status !== 401 || loggingOut)
      throw error;
    if (refreshAtStart !== refreshVersion || (await refreshSession(version))) {
      assertCurrent();
      try {
        const result = await rawApiRequest<T>(path, options);
        assertCurrent();
        return result;
      } catch (retryError) {
        assertCurrent();
        if (!(retryError instanceof ApiError) || retryError.status !== 401)
          throw retryError;
      }
    }
    assertCurrent();
    if (notifyExpiry) handleExpiry();
    throw error;
  }
}
