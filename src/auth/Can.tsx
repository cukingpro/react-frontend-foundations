import type { ReactNode } from 'react';
import { useCan } from './useCan';

export function Can({
  permission,
  resource,
  children,
  fallback = null,
}: {
  permission: Parameters<typeof useCan>[0];
  resource?: Parameters<typeof useCan>[1];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return useCan(permission, resource) ? children : fallback;
}
