import { Navigate, useRoutes } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { authRoutes } from './auth';
import { mainRoutes } from './main';
import { landingRoutes } from './landing';
import { authDemoRoutes } from './auth-demo';
import { dashboardRoutes } from './dashboard';
import { superAdminRoutes } from './super-admin';
import { facilityAdminRoutes } from './facility-admin';
import { componentsRoutes } from './components';
import { adminDashboardRoutes } from './admin-dashboard';

const templateRoutes = import.meta.env.DEV ? [...authDemoRoutes, ...dashboardRoutes, ...adminDashboardRoutes, ...componentsRoutes] : [];

export function Router() {
  return useRoutes([
    ...landingRoutes,
    ...authRoutes,
    ...superAdminRoutes,
    ...facilityAdminRoutes,
    ...templateRoutes,
    ...mainRoutes,
    { path: '*', element: <Navigate to={paths.page404} replace /> },
  ]);
}
