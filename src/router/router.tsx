import { lazy } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { CourseDashboardPage } from '../pages/CourseDashboardPage';
import { LandingPage } from '../pages/LandingPage';
import { PracticePage } from '../pages/PracticePage';
import { ProfilePage } from '../pages/ProfilePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AppLayout, AuthLayout } from './layouts';
import { paths } from './paths';

const Details = lazy(() => import('../pages/CourseDetailPage'));
const Edit = lazy(() => import('../pages/EditCoursePage'));
const New = lazy(() => import('../pages/NewCoursePage'));
const Admin = lazy(() => import('../pages/AdminPage'));

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: paths.login, element: <h1>Đăng nhập</h1> }],
  },
  {
    element: <AppLayout />,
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
        path: paths.courses,
        element: <Outlet />,
        children: [
          { index: true, element: <CourseDashboardPage /> },
          { path: paths.newCourse, element: <New /> },
          { path: paths.coursePattern, element: <Details /> },
          { path: paths.editPattern, element: <Edit /> },
        ],
      },
      { path: paths.admin, element: <Admin /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
