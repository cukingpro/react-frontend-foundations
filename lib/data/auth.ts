import 'server-only';
import { apiFetch } from '@/lib/api/client';
import type { SessionUser } from '@/lib/auth/token';

interface LoginResponse {
  user: SessionUser;
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser> {
  const response = await apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return {
    userId: response.user.userId,
    email: response.user.email,
    name: response.user.name,
    role: response.user.role,
  };
}
