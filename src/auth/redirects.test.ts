import { describe, expect, it } from 'vitest';
import { getSafeRedirect } from './redirects';
import { paths } from '../router/paths';

const origin = 'https://studio.example';

describe('getSafeRedirect', () => {
  it('accepts a same-origin path and preserves search and hash', () => {
    const destination = `${paths.course('123')}?tab=overview#details`;
    expect(getSafeRedirect(destination, origin)).toBe(destination);
    expect(getSafeRedirect(paths.home, origin)).toBe(paths.home);
  });

  it.each([
    null,
    '',
    '//evil.com',
    'https://evil.com',
    `${origin}${paths.admin}`,
    '/\\evil.com',
    '/%2fexample.com',
    '/%5cexample.com',
    '/\t/example.com',
    '/%',
    paths.login,
    '/%6cogin',
    `${paths.login}/?again=true`,
  ])('falls back for %j', (target) => {
    expect(getSafeRedirect(target, origin)).toBe(paths.courses);
  });
});
