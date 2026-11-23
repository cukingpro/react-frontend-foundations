import { useParams } from 'react-router-dom';
import { isCourseId } from '../router/paths';
import { NotFoundPage } from './NotFoundPage';

export default function EditCoursePage() {
  const { courseId } = useParams();
  if (!isCourseId(courseId)) return <NotFoundPage />;
  return <h1>Chỉnh sửa khóa học {courseId}</h1>;
}
