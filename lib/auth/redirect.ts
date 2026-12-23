export function sanitizeNextPath(
  value: string | null | undefined,
  fallback = '/flights',
): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//')) return fallback;
  if (trimmed.includes('\\') || trimmed.includes('\n') || trimmed.includes('\r')) {
    return fallback;
  }
  if (trimmed === '/login' || trimmed.startsWith('/login?')) return fallback;
  return trimmed;
}
