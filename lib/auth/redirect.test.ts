import { describe, expect, it } from 'vitest';
import { sanitizeNextPath } from './redirect';

describe('sanitizeNextPath', () => {
  it('keeps safe internal paths with query strings', () => {
    expect(sanitizeNextPath('/flights?status=delayed&page=2')).toBe(
      '/flights?status=delayed&page=2',
    );
    expect(sanitizeNextPath('/flights/flt_001/edit')).toBe('/flights/flt_001/edit');
  });

  it('falls back for external, protocol-relative, or malformed paths', () => {
    expect(sanitizeNextPath('https://evil.example/phish')).toBe('/flights');
    expect(sanitizeNextPath('//evil.example')).toBe('/flights');
    expect(sanitizeNextPath('/\\evil')).toBe('/flights');
    expect(sanitizeNextPath('/flights\nSet-Cookie: x=1')).toBe('/flights');
    expect(sanitizeNextPath(null)).toBe('/flights');
    expect(sanitizeNextPath(undefined, '/custom')).toBe('/custom');
  });

  it('prevents login redirect loops', () => {
    expect(sanitizeNextPath('/login')).toBe('/flights');
    expect(sanitizeNextPath('/login?next=/flights')).toBe('/flights');
  });
});
