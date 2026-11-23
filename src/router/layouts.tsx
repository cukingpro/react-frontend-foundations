import { Suspense, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate, useNavigation } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import { Can } from '../auth/Can';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import { Footer } from '../components/common/Footer';
import { paths } from './paths';

export function AppLayout({ children }: { children?: ReactNode }) {
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { state, logout } = useAuth();
  const [logoutStatus, setLogoutStatus] = useState<
    'idle' | 'pending' | 'failed'
  >('idle');
  async function signOut() {
    setLogoutStatus('pending');
    try {
      await logout();
      setLogoutStatus('idle');
      void navigate(paths.login, { replace: true });
    } catch {
      setLogoutStatus('failed');
    }
  }
  return (
    <>
      <a className="skip-link" href="#main">
        Bỏ qua điều hướng
      </a>
      <div className="workspace routed-workspace">
        <header className="topbar route-header">
          <strong>Course Studio · Module 5</strong>
          <nav aria-label="Điều hướng chính" className="route-nav">
            <NavLink to={paths.home} end>
              Trang chủ
            </NavLink>
            <NavLink to={paths.courses}>Khóa học</NavLink>
            <Can permission="user:manage">
              <NavLink to={paths.admin}>Quản trị</NavLink>
            </Can>
            {state.status === 'authenticated' ? (
              <Button
                variant="secondary"
                onClick={() => void signOut()}
                disabled={logoutStatus === 'pending'}
              >
                Đăng xuất
              </Button>
            ) : (
              <NavLink to={paths.login}>Đăng nhập</NavLink>
            )}
          </nav>
        </header>
        {logoutStatus === 'failed' && (
          <p role="alert">Chưa thể đăng xuất. Vui lòng thử lại.</p>
        )}
        {navigation.state !== 'idle' && (
          <progress className="route-progress" aria-label="Đang tải trang" />
        )}
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<p role="status">Đang tải trang…</p>}>
            {children ?? <Outlet />}
          </Suspense>
        </main>
        <Toast />
        <Footer />
      </div>
    </>
  );
}

export function AuthLayout() {
  return (
    <main className="workspace routed-workspace auth-layout">
      <NavLink to={paths.home}>← Trang chủ</NavLink>
      <Outlet />
    </main>
  );
}
