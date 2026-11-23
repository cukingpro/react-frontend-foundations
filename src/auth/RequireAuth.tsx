import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './authContext';
import { loginDestination } from './redirects';

export function RequireAuth() {
  const { state } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (state.status === 'loading')
    return <p role="status">Đang khôi phục phiên…</p>;
  if (state.status === 'unauthenticated')
    return (
      <Navigate to={loginDestination(`${pathname}${search}${hash}`)} replace />
    );
  return <Outlet />;
}
