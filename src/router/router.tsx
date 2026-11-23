import { lazy } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { RequireAuth } from '../auth/RequireAuth';
import { requireSession, withSession } from '../auth/requireSession';
import { LoginPage } from '../pages/LoginPage';
import { CourseDashboardPage } from '../pages/CourseDashboardPage';
import { LandingPage } from '../pages/LandingPage';
import { PracticePage } from '../pages/PracticePage';
import { ProfilePage } from '../pages/ProfilePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AppLayout, AuthLayout } from './layouts';
import { paths } from './paths';
import { RouteError } from './RouteError';
import {
  courseAction,
  courseListLoader,
  courseLoader,
  shouldRevalidateCourseList,
} from '../features/dashboard/courseRoutes';

const Details = lazy(() => import('../pages/CourseDetailPage'));
const Edit = lazy(() => import('../pages/EditCoursePage'));
const New = lazy(() => import('../pages/NewCoursePage'));
const Admin = lazy(() => import('../pages/AdminPage'));

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [{ path: paths.login, element: <LoginPage /> }],
  },
  {
    element: <AppLayout />,
    errorElement: (
      <AppLayout>
        <RouteError />
      </AppLayout>
    ),
    children: [
      {
        path: paths.home,
        element: (
          <>
            <LandingPage />
            <PracticePage />
            <ProfilePage />
          </>
        ),
      },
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
                loader: withSession(() => null),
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
                loader: withSession(courseLoader),
                action: withSession(courseAction),
              },
            ],
          },
          {
            path: paths.admin,
            element: <Admin />,
            loader: async (args) => {
              await requireSession(args);
              return null;
            },
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
