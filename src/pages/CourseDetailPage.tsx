import { Link, useParams } from 'react-router-dom';
import { initialCourses } from '../features/courses/data';
import { isCourseId, paths } from '../router/paths';
import { NotFoundPage } from './NotFoundPage';

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const course = isCourseId(courseId)
    ? initialCourses[Number(courseId) - 1]
    : undefined;
  if (!course || !courseId) return <NotFoundPage />;
  return (
    <section>
      <h1>{course.title}</h1>
      <p>{course.description}</p>
      <div className="row wrap">
        <Link to={paths.courses}>Về danh sách khóa học</Link>
        <Link to={paths.editCourse(courseId)}>Chỉnh sửa</Link>
      </div>
    </section>
  );
}
