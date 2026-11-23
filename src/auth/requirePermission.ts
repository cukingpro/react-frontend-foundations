import { can } from './permissions';

export function requirePermission(...args: Parameters<typeof can>) {
  if (!can(...args)) throw new Response(null, { status: 403 });
}
