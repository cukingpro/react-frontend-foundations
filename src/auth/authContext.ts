import { createContext, useContext } from 'react';
import type { AuthState, login, logout } from './session';

export const AuthContext = createContext<{
  state: AuthState;
  login: typeof login;
  logout: typeof logout;
} | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
