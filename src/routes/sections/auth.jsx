import { lazy } from 'react';
import { Outlet, Navigate } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { AuthLayout } from 'src/layouts/auth';

import { GuestGuard } from 'src/auth/guard';

const SignInPage = lazy(() => import('src/pages/auth/jwt/sign-in'));
const ForgetPasswordPage = lazy(() => import('src/pages/auth/jwt/forget-password'));
const VerifyPasswordPage = lazy(() => import('src/pages/auth/jwt/verify-password'));
const ResetPasswordPage = lazy(() => import('src/pages/auth/jwt/reset-password'));

const authPages = [
  { path: 'sign-in', element: <SignInPage /> },
  { path: 'forget-password', element: <ForgetPasswordPage /> },
  { path: 'verify-password', element: <VerifyPasswordPage /> },
  { path: 'reset-password', element: <ResetPasswordPage /> },
];

export const authRoutes = [
  {
    element: (
      <GuestGuard>
        <AuthLayout>
          <Outlet />
        </AuthLayout>
      </GuestGuard>
    ),
    children: [...authPages, { path: 'admin', children: [{ index: true, element: <Navigate to={paths.auth.admin.signIn} replace /> }, ...authPages] }],
  },
  { path: 'auth/*', element: <Navigate to={paths.auth.jwt.signIn} replace /> },
];
