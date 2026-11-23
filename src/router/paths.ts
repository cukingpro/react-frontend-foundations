const courses = '/courses';
const coursePattern = ':courseId';

export const paths = {
  home: '/',
  login: '/login',
  courses,
  newCourse: `${courses}/new`,
  course: (id: string) => `${courses}/${encodeURIComponent(id)}`,
  editCourse: (id: string) => `${courses}/${encodeURIComponent(id)}/edit`,
  admin: '/admin',
  coursePattern,
  editPattern: `${coursePattern}/edit`,
};

export function isCourseId(id: string | undefined): id is string {
  return id !== undefined && /^\d+$/.test(id);
}
