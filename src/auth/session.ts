import {
  apiRequest,
  endApiSession,
  rawApiRequest,
  resetApiSession,
  wireSessionExpiry,
  wireForbidden,
} from '../services/dashboardApi';
import { queryClient } from '../services/queryClient';
import { setToast } from '../components/ui/toastStore';
import type { Role } from './permissions';
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

type Credentials = { email: string; password: string };
export type AuthState =
  | { status: 'loading' }
  | { status: 'unauthenticated'; message?: string }
  | { status: 'authenticated'; user: User };

let state: AuthState = { status: 'loading' };
const listeners = new Set<() => void>();
let revision = 0;
let restoring: Promise<void> | undefined;
let signingOut: Promise<void> | undefined;
const logoutKey = 'course-studio:logout';

function setState(next: AuthState) {
  state = next;
  for (const listener of listeners) listener();
}

export function getAuthState() {
  return state;
}

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function restoreSession() {
  if (state.status !== 'loading') return Promise.resolve();
  if (!restoring) {
    const current = revision;
    restoring = apiRequest<{ user: User }>('/me', {}, false)
      .then(({ user }) => {
        if (revision === current) setState({ status: 'authenticated', user });
      })
      .catch(() => {
        if (revision === current) setState({ status: 'unauthenticated' });
      });
  }
  return restoring;
}

function clearSession(message?: string) {
  revision += 1;
  checkingUser = undefined;
  resetApiSession();
  queryClient.clear();
  setToast(null);
  setState({ status: 'unauthenticated', message });
}

let checkingUser: Promise<void> | undefined;

export function refreshUser() {
  if (state.status !== 'authenticated') return Promise.resolve();
  if (checkingUser) return checkingUser;
  const current = revision;
  const previous = state.user;
  const pending = apiRequest<{ user: User }>('/me')
    .then(({ user }) => {
      if (revision !== current) return;
      const changed = previous.role !== user.role || previous.id !== user.id;
      if (changed) {
        void queryClient.resetQueries();
      }
      setState({ status: 'authenticated', user });
    })
    .finally(() => {
      if (checkingUser === pending) checkingUser = undefined;
    });
  checkingUser = pending;
  return pending;
}

wireForbidden(refreshUser);

function broadcastLogout() {
  try {
    localStorage.setItem(logoutKey, crypto.randomUUID());
  } catch {
    // Storage may be unavailable; local logout still succeeds.
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === logoutKey && event.newValue) clearSession();
  });
}

wireSessionExpiry(() => {
  clearSession('Your session has expired');
  broadcastLogout();
});

export async function login(credentials: Credentials) {
  await signingOut;
  const current = revision;
  const { user } = await rawApiRequest<{ user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
  if (revision !== current) return;
  revision += 1;
  resetApiSession();
  queryClient.clear();
  setState({ status: 'authenticated', user });
}

export function logout() {
  if (!signingOut) {
    signingOut = endApiSession()
      .then(() => {
        clearSession();
        broadcastLogout();
      })
      .finally(() => {
        signingOut = undefined;
      });
  }
  return signingOut;
}
