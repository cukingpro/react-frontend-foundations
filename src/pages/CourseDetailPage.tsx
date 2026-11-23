import { useQuery } from '@tanstack/react-query';
import { Form, Link, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { courseOptions } from '../features/dashboard/coursesApi';
import { isCourseId, paths } from '../router/paths';
import { NotFoundPage } from './NotFoundPage';

function CourseDetails({ id }: { id: string }) {
  const query = useQuery(courseOptions(id));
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
        <Link to={paths.courses}>Về danh sách khóa học</Link>
        <Link to={paths.editCourse(id)}>Chỉnh sửa</Link>
        <Form method="post">
          <Button type="submit" name="intent" value="delete">
            Xóa khóa học
          </Button>
        </Form>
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
