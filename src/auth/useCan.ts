import { useAuth } from './authContext';
import { can, type Permission } from './permissions';

export function useCan(
  permission: Permission,
  resource?: Parameters<typeof can>[2],
) {
  const { state } = useAuth();
  return can(
    state.status === 'authenticated' ? state.user : null,
    permission,
    resource,
  );
}
