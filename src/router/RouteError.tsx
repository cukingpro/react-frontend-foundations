import {
  isRouteErrorResponse,
  useRevalidator,
  useRouteError,
} from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import { ApiError } from '../services/dashboardApi';

export function RouteError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const status =
    isRouteErrorResponse(error) || error instanceof ApiError
      ? error.status
      : undefined;
  if (status === 404) return <NotFoundPage />;
  if (status === 403) return <ForbiddenPage />;
  const title =
    status === 500
      ? '500 · Máy chủ gặp lỗi'
      : status === 401
        ? '401 · Cần đăng nhập'
        : 'Không thể mở trang';
  return (
    <section>
      <h1>{title}</h1>
      <p role="alert">Không thể hoàn tất yêu cầu.</p>
      <Button
        disabled={revalidator.state !== 'idle'}
        onClick={() => revalidator.revalidate()}
      >
        Thử lại
      </Button>
    </section>
  );
}
