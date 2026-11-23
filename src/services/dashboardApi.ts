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

export async function apiRequest<T>(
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
