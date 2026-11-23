import { Link } from 'react-router-dom';
import { paths } from '../router/paths';

export function NotFoundPage() {
  return (
    <section>
      <h1>404 · Không tìm thấy</h1>
      <p>Trang hoặc khóa học này không tồn tại.</p>
      <Link to={paths.courses}>Về danh sách khóa học</Link>
    </section>
  );
}
