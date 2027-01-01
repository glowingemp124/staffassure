import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { ROLES } from 'src/constants/roles';
import { DashboardLayout } from 'src/layouts/dashboard';
import { navDataSuperAdmin, accountDataSuperAdmin } from 'src/layouts/config-nav-super-admin';

import { LoadingScreen } from 'src/components/loading-screen';

import { ProtectedRoute } from 'src/auth/guard';

const DashboardPage = lazy(() => import('src/pages/super-admin/dashboard'));
const OperationsPage = lazy(() => import('src/pages/super-admin/operations'));
const OperationsDetailsPage = lazy(() => import('src/pages/super-admin/operations/details'));
const CoveragePage = lazy(() => import('src/pages/super-admin/coverage'));
const FacilityListPage = lazy(() => import('src/pages/super-admin/facilities/list'));
const FacilityCreatePage = lazy(() => import('src/pages/super-admin/facilities/new'));
const FacilityDetailsPage = lazy(() => import('src/pages/super-admin/facilities/details'));
const FacilityEditPage = lazy(() => import('src/pages/super-admin/facilities/edit'));
const InvitationsPage = lazy(() => import('src/pages/super-admin/invitations'));
const ActivityPage = lazy(() => import('src/pages/super-admin/activity'));
const ProfilePage = lazy(() => import('src/pages/profile'));

export const superAdminRoutes = [
  {
    path: 'super-admin-dashboard',
    element: (
      <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
        <DashboardLayout data={{ nav: navDataSuperAdmin, account: accountDataSuperAdmin }}>
          <Suspense fallback={<LoadingScreen />}>
            <Outlet />
          </Suspense>
        </DashboardLayout>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'operations', element: <OperationsPage /> },
      { path: 'operations/:id', element: <OperationsDetailsPage /> },
      { path: 'coverage', element: <CoveragePage /> },
      { path: 'facilities', element: <FacilityListPage /> },
      { path: 'facilities/new', element: <FacilityCreatePage /> },
      { path: 'facilities/:id', element: <FacilityDetailsPage /> },
      { path: 'facilities/:id/edit', element: <FacilityEditPage /> },
      { path: 'invitations', element: <InvitationsPage /> },
      { path: 'activity', element: <ActivityPage /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },
];
