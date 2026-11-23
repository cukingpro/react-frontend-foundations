import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  apiRequest,
  resetApiSession,
  wireForbidden,
  wireSessionExpiry,
} from './dashboardApi';

afterEach(() => {
  vi.unstubAllGlobals();
  resetApiSession();
  wireSessionExpiry(() => {});
  wireForbidden(() => Promise.resolve());
});

describe('dashboard API session handling', () => {
  it('shares one refresh for simultaneous and late 401 responses', async () => {
    let sendLate: (response: Response) => void = () => {};
    const late = new Promise<Response>((resolve) => {
      sendLate = resolve;
    });
    const seen = new Set<string>();
    const refresh = vi.fn(() => Response.json({}));
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string) => {
        if (input.endsWith('/auth/refresh')) return refresh();
        if (seen.has(input)) return Response.json({ ok: true });
        seen.add(input);
        return input.endsWith('/late')
          ? late
          : Response.json({}, { status: 401 });
      }),
    );
    const lateRequest = apiRequest('/late');
    await expect(
      Promise.all([apiRequest('/a'), apiRequest('/b')]),
    ).resolves.toEqual([{ ok: true }, { ok: true }]);
    sendLate(Response.json({}, { status: 401 }));
    await expect(lateRequest).resolves.toEqual({ ok: true });
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('retries once and signals expiry if the retry is still unauthorized', async () => {
    const expired = vi.fn();
    wireSessionExpiry(expired);
    const fetch = vi.fn((input: string) =>
      input.endsWith('/auth/refresh')
        ? Response.json({})
        : Response.json({}, { status: 401 }),
    );
    vi.stubGlobal('fetch', fetch);
    await expect(apiRequest('/courses')).rejects.toMatchObject({ status: 401 });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('refreshes the user on 403 without refreshing the session or logging out', async () => {
    const blocked = vi.fn(async () => {});
    const expired = vi.fn();
    wireForbidden(blocked);
    wireSessionExpiry(expired);
    const fetch = vi.fn(() => Response.json({}, { status: 403 }));
    vi.stubGlobal('fetch', fetch);
    await expect(apiRequest('/courses')).rejects.toMatchObject({ status: 403 });
    expect(blocked).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(expired).not.toHaveBeenCalled();
  });
});
