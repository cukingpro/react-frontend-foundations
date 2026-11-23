import { Suspense, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigation } from 'react-router-dom';
import { Footer } from '../components/common/Footer';
import { paths } from './paths';

export function AppLayout({ children }: { children?: ReactNode }) {
  const navigation = useNavigation();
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
            <NavLink to={paths.admin}>Quản trị</NavLink>
            <NavLink to={paths.login}>Đăng nhập</NavLink>
          </nav>
        </header>
        {navigation.state !== 'idle' && (
          <progress className="route-progress" aria-label="Đang tải trang" />
        )}
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<p role="status">Đang tải trang…</p>}>
            {children ?? <Outlet />}
          </Suspense>
        </main>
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
