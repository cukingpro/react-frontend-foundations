import { paths } from '../router/paths';

export function getSafeRedirect(
  value: string | null,
  origin = window.location.origin,
): string {
  if (!value?.startsWith('/') || value.startsWith('//') || /[\\\s]/.test(value))
    return paths.courses;
  try {
    const url = new URL(value, origin);
    const decodedPath = decodeURIComponent(url.pathname);
    if (
      url.origin !== origin ||
      decodedPath.startsWith('//') ||
      decodedPath.includes('\\') ||
      decodedPath.replace(/\/+$/, '').toLowerCase() === paths.login
    )
      return paths.courses;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return paths.courses;
  }
}

export function loginDestination(destination: string) {
  return `${paths.login}?${new URLSearchParams({ redirectTo: destination })}`;
}
