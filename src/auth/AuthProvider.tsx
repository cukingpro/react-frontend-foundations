import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { AuthContext } from './authContext';
import {
  getAuthState,
  login,
  logout,
  restoreSession,
  subscribeAuth,
} from './session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribeAuth, getAuthState);
  useEffect(() => {
    void restoreSession();
  }, []);
  const value = useMemo(() => ({ state, login, logout }), [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
