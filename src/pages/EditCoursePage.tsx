import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { DashboardCourseForm } from '../features/dashboard/DashboardCourseForm';
import { courseOptions } from '../features/dashboard/coursesApi';
import { isCourseId } from '../router/paths';
import { NotFoundPage } from './NotFoundPage';

export default function EditCoursePage() {
  const { courseId } = useParams();
  return isCourseId(courseId) ? <EditCourse id={courseId} /> : <NotFoundPage />;
}

function EditCourse({ id }: { id: string }) {
  const query = useQuery(courseOptions(id));
  if (query.error) throw query.error;
  if (!query.data) return <p role="status">Đang tải khóa học…</p>;
  return (
    <section>
      <h1>Chỉnh sửa khóa học</h1>
      <DashboardCourseForm key={id} course={query.data} />
    </section>
  );
}
