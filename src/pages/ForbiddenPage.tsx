import { Link } from 'react-router-dom';
import { paths } from '../router/paths';

export function ForbiddenPage() {
  return (
    <section>
      <h1>403 · Không có quyền</h1>
      <p role="alert">Tài khoản của bạn không được phép truy cập trang này.</p>
      <Link to={paths.courses}>Về danh sách khóa học</Link>
    </section>
  );
}
