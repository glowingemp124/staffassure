import { Navigate, useRoutes } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { authRoutes } from './auth';
import { mainRoutes } from './main';
import { authDemoRoutes } from './auth-demo';
import { dashboardRoutes } from './dashboard';
import { superAdminRoutes } from './super-admin';
import { componentsRoutes } from './components';
import { adminDashboardRoutes } from './admin-dashboard';

const templateRoutes = import.meta.env.DEV ? [...authDemoRoutes, ...dashboardRoutes, ...adminDashboardRoutes, ...componentsRoutes] : [];

export function Router() {
  return useRoutes([
    { path: '/', element: <Navigate to={paths.auth.jwt.signIn} replace /> },
    ...authRoutes,
    ...superAdminRoutes,
    ...templateRoutes,
    ...mainRoutes,
    { path: '*', element: <Navigate to={paths.page404} replace /> },
  ]);
}
