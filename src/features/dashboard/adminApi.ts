import { queryOptions } from '@tanstack/react-query';
import type { User } from '../../auth/session';
import { apiRequest } from '../../services/dashboardApi';

export const adminUsersOptions = (request?: AbortSignal) =>
  queryOptions({
    queryKey: ['admin', 'users'],
    queryFn: ({ signal }) =>
      apiRequest<User[]>('/admin/users', {
        signal: request ? AbortSignal.any([signal, request]) : signal,
      }),
  });
