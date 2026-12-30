import { lazy, Suspense } from 'react';
import { Outlet, Navigate } from 'react-router-dom';

import { ROLES } from 'src/constants/roles';
import { FacilityAdminLayout } from 'src/layouts/facility-admin';

import { WorkforceToolsLayout } from 'src/sections/facility-admin/workforce-tools';

import { LoadingScreen } from 'src/components/loading-screen';

import { ProtectedRoute } from 'src/auth/guard';

const DashboardPage = lazy(() => import('src/pages/facility-admin/dashboard'));
const SchedulePage = lazy(() => import('src/pages/facility-admin/schedule'));
const RequestsPage = lazy(() => import('src/pages/facility-admin/requests'));
const StaffListPage = lazy(() => import('src/pages/facility-admin/staff/list'));
const StaffDetailsPage = lazy(() => import('src/pages/facility-admin/staff/details'));
const TimesheetsPage = lazy(() => import('src/pages/facility-admin/timesheets'));
const ActivityPage = lazy(() => import('src/pages/facility-admin/activity'));
const CoveragePage = lazy(() => import('src/pages/facility-admin/coverage'));
const OvertimePage = lazy(() => import('src/pages/facility-admin/overtime'));
const OnboardingPage = lazy(() => import('src/pages/facility-admin/onboarding'));
const AvailabilityPage = lazy(() => import('src/pages/facility-admin/availability'));
const CredentialsPage = lazy(() => import('src/pages/facility-admin/credentials'));
const AlertsPage = lazy(() => import('src/pages/facility-admin/alerts'));
const EmployeeAppPage = lazy(() => import('src/pages/facility-admin/employee-app'));
const AttendancePage = lazy(() => import('src/pages/facility-admin/attendance'));
const SettingsPage = lazy(() => import('src/pages/facility-admin/settings'));
const PermissionsPage = lazy(() => import('src/pages/facility-admin/permissions'));
const ShiftLengthsPage = lazy(() => import('src/pages/facility-admin/shift-lengths'));
const ProfilePage = lazy(() => import('src/pages/profile'));

export const facilityAdminRoutes = [
  {
    path: 'facility-admin-dashboard',
    element: (
      <ProtectedRoute allowedRoles={[ROLES.FACILITY_ADMIN]}>
        <FacilityAdminLayout>
          <Suspense fallback={<LoadingScreen />}>
            <Outlet />
          </Suspense>
        </FacilityAdminLayout>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'schedule', element: <SchedulePage /> },
      { path: 'requests', element: <RequestsPage /> },
      { path: 'staff', element: <StaffListPage /> },
      { path: 'staff/:id', element: <StaffDetailsPage /> },
      { path: 'timesheets', element: <TimesheetsPage /> },
      { path: 'activity', element: <ActivityPage /> },
      { path: 'coverage', element: <CoveragePage /> },
      { path: 'overtime', element: <OvertimePage /> },
      { path: 'settings', element: <SettingsPage /> },
      {
        path: 'workforce-tools',
        element: <WorkforceToolsLayout />,
        children: [
          { index: true, element: <Navigate to="onboarding" replace /> },
          { path: 'onboarding', element: <OnboardingPage /> },
          { path: 'backup-alerts', element: <AlertsPage /> },
          { path: 'mobile-preview', element: <EmployeeAppPage /> },
          { path: 'availability', element: <AvailabilityPage /> },
          { path: 'credentials', element: <CredentialsPage /> },
          { path: 'attendance', element: <AttendancePage /> },
          { path: 'permissions', element: <PermissionsPage /> },
          { path: 'shift-lengths', element: <ShiftLengthsPage /> },
        ],
      },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },
];
