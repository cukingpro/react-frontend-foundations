import { useQuery } from '@tanstack/react-query';
import { Link, useFetcher } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import {
  courseListOptions,
  type DashboardCourse,
} from '../features/dashboard/coursesApi';
import { paths } from '../router/paths';

function CourseRow({ course }: { course: DashboardCourse }) {
  const fetcher = useFetcher();
  const intent = fetcher.formData?.get('intent');
  if (intent === 'delete-row') return null;
  const status =
    intent === 'publish'
      ? 'published'
      : intent === 'unpublish'
        ? 'draft'
        : course.status;
  return (
    <tr aria-busy={fetcher.state !== 'idle'}>
      <th scope="row">
        <Link to={paths.course(course.id)}>{course.title}</Link>
      </th>
      <td>{course.instructorName}</td>
      <td>{status}</td>
      <td>{course.price}</td>
      <td>
        <fetcher.Form
          method="post"
          action={paths.course(course.id)}
          className="row wrap"
        >
          <Button
            type="submit"
            name="intent"
            value={status === 'published' ? 'unpublish' : 'publish'}
            disabled={fetcher.state !== 'idle'}
          >
            {status === 'published' ? 'Hủy xuất bản' : 'Xuất bản'}
          </Button>
          <Button
            type="submit"
            name="intent"
            value="delete-row"
            disabled={fetcher.state !== 'idle'}
          >
            Xóa
          </Button>
        </fetcher.Form>
      </td>
    </tr>
  );
}

export function CourseDashboardPage() {
  const query = useQuery(courseListOptions());
  if (query.error) throw query.error;
  if (!query.data) return <p role="status">Đang tải khóa học…</p>;
  return (
    <section>
      <div className="page-heading">
        <h1>Thư viện khóa học</h1>
        <Link to={paths.newCourse}>Thêm khóa học</Link>
      </div>
      <div className="dashboard-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Tên khóa học</th>
              <th scope="col">Giảng viên</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">Giá</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {query.data.items.map((course) => (
              <CourseRow key={course.id} course={course} />
            ))}
          </tbody>
        </table>
      </div>
      {!query.data.items.length && <p>Không tìm thấy khóa học.</p>}
    </section>
  );
}
