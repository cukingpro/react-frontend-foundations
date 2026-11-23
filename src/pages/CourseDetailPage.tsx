import { useQuery } from '@tanstack/react-query';
import { Form, Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Can } from '../auth/Can';
import { PublishedDeleteHint } from '../features/dashboard/PublishedDeleteHint';
import { courseOptions } from '../features/dashboard/coursesApi';
import { isCourseId, paths } from '../router/paths';
import { NotFoundPage } from './NotFoundPage';

function CourseDetails({ id }: { id: string }) {
  const query = useQuery(courseOptions(id));
  const state: { listSearch?: unknown } | null = useLocation().state;
  const listSearch =
    typeof state?.listSearch === 'string' && state.listSearch.startsWith('?')
      ? state.listSearch
      : '';
  if (query.error) throw query.error;
  const course = query.data;
  if (!course) return <p role="status">Đang tải khóa học…</p>;
  return (
    <section>
      <h1>{course.title}</h1>
      <p>{course.description}</p>
      <p>
        {course.instructorName} · {course.status} · {course.price}
      </p>
      <div className="row wrap">
        <Link to={{ pathname: paths.courses, search: listSearch }}>
          Về danh sách khóa học
        </Link>
        <Can permission="course:update" resource={course}>
          <Link to={paths.editCourse(id)}>Chỉnh sửa</Link>
        </Can>
        <Can
          permission="course:delete"
          resource={course}
          fallback={
            course.status === 'published' ? (
              <Can permission="course:publish" resource={course}>
                <PublishedDeleteHint />
              </Can>
            ) : null
          }
        >
          <Form method="post">
            <Button type="submit" name="intent" value="delete">
              Xóa khóa học
            </Button>
          </Form>
        </Can>
      </div>
    </section>
  );
}

export default function CourseDetailPage() {
  const { courseId } = useParams();
  return isCourseId(courseId) ? (
    <CourseDetails id={courseId} />
  ) : (
    <NotFoundPage />
  );
}
