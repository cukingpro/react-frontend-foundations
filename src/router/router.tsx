import { lazy } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { RequireAuth } from '../auth/RequireAuth';
import { requireSession, withSession } from '../auth/requireSession';
import { requirePermission } from '../auth/requirePermission';
import { LoginPage } from '../pages/LoginPage';
import { CourseDashboardPage } from '../pages/CourseDashboardPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AppLayout, AuthLayout } from './layouts';
import { paths } from './paths';
import { RouteError } from './RouteError';
import {
  courseAction,
  courseListLoader,
  courseLoader,
  shouldRevalidateCourseList,
  toRouteError,
} from '../features/dashboard/courseRoutes';
import { adminUsersOptions } from '../features/dashboard/adminApi';
import { queryClient } from '../services/queryClient';

const Details = lazy(() => import('../pages/CourseDetailPage'));
const Edit = lazy(() => import('../pages/EditCoursePage'));
const New = lazy(() => import('../pages/NewCoursePage'));
const Admin = lazy(() => import('../pages/AdminPage'));
const Home = lazy(() => import('../pages/HomePage'));

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [{ path: paths.login, element: <LoginPage /> }],
  },
  {
    element: <AppLayout />,
    hydrateFallbackElement: (
      <AppLayout>
        <p role="status">Đang tải trang…</p>
      </AppLayout>
    ),
    errorElement: (
      <AppLayout>
        <RouteError />
      </AppLayout>
    ),
    children: [
      { path: paths.home, element: <Home /> },
      {
        element: <RequireAuth />,
        children: [
          {
            path: paths.courses,
            element: <Outlet />,
            errorElement: <RouteError />,
            children: [
              {
                index: true,
                element: <CourseDashboardPage />,
                loader: withSession(courseListLoader),
                shouldRevalidate: shouldRevalidateCourseList,
              },
              {
                path: paths.newCourse,
                element: <New />,
                loader: async (args) => {
                  requirePermission(
                    await requireSession(args),
                    'course:create',
                  );
                  return null;
                },
                action: withSession(courseAction),
              },
              {
                path: paths.coursePattern,
                element: <Details />,
                loader: withSession(courseLoader),
                action: withSession(courseAction),
              },
              {
                path: paths.editPattern,
                element: <Edit />,
                loader: async (args) => {
                  const user = await requireSession(args);
                  const course = await courseLoader(args);
                  requirePermission(user, 'course:update', course);
                  return course;
                },
                action: withSession(courseAction),
              },
              {
                path: '*',
                element: <NotFoundPage />,
                loader: withSession(() => null),
              },
            ],
          },
          {
            path: paths.admin,
            element: <Admin />,
            errorElement: <RouteError />,
            loader: async (args) => {
              requirePermission(await requireSession(args), 'user:manage');
              try {
                await queryClient.ensureQueryData(
                  adminUsersOptions(args.request.signal),
                );
              } catch (error) {
                toRouteError(error);
              }
              return null;
            },
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
