import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Footer } from '../components/common/Footer';
import { paths } from './paths';

export function AppLayout() {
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
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<p role="status">Đang tải trang…</p>}>
            <Outlet />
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
