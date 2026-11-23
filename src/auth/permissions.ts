import type { courseStatuses } from '../features/dashboard/courseStatuses';

export type Role = 'admin' | 'instructor' | 'student';
export type Permission =
  | 'course:create'
  | 'course:update'
  | 'course:delete'
  | 'course:publish'
  | 'user:manage';

type Principal = { id: string; role: Role };
type CourseResource = {
  instructorId: string;
  status: (typeof courseStatuses)[number];
};

const coursePermissions: readonly Permission[] = [
  'course:create',
  'course:update',
  'course:delete',
  'course:publish',
];
const rolePermissions: Record<Role, readonly Permission[]> = {
  admin: [...coursePermissions, 'user:manage'],
  instructor: coursePermissions,
  student: [],
};

export function can(
  user: Principal | null | undefined,
  permission: Permission,
  resource?: CourseResource,
): boolean {
  if (!user || !rolePermissions[user.role]?.includes(permission)) return false;
  if (permission === 'course:create' || permission === 'user:manage')
    return true;
  if (
    !resource ||
    (permission === 'course:delete' && resource.status === 'published')
  )
    return false;
  return user.role === 'admin' || resource.instructorId === user.id;
}
