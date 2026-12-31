import { lazy, Suspense } from 'react';
import { Outlet, Navigate } from 'react-router-dom';

import { ROLES } from 'src/constants/roles';
import { FacilityLayout } from 'src/layouts/facility';

import { WorkforceToolsLayout } from 'src/sections/facility-admin/workforce-tools';

import { LoadingScreen } from 'src/components/loading-screen';

import { ProtectedRoute } from 'src/auth/guard';

const AdminDashboardPage = lazy(() => import('src/pages/facility-admin/dashboard'));
const DirectorDashboardPage = lazy(() => import('src/pages/facility-director/dashboard'));
const SupervisorDashboardPage = lazy(() => import('src/pages/facility-supervisor/dashboard'));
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

const createRoleRoutes = (path, role, children) => ({
  path,
  element: (
    <ProtectedRoute allowedRoles={[role]}>
      <FacilityLayout>
        <Suspense fallback={<LoadingScreen />}>
          <Outlet />
        </Suspense>
      </FacilityLayout>
    </ProtectedRoute>
  ),
  children: [
    ...children,
    { path: 'schedule', element: <SchedulePage /> },
    { path: 'coverage', element: <CoveragePage /> },
    { path: 'profile', element: <ProfilePage /> },
  ],
});

const staffRoutes = [
  { path: 'staff', element: <StaffListPage /> },
  { path: 'staff/:id', element: <StaffDetailsPage /> },
];

const workforceToolRoutes = {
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
};

export const facilityRoutes = [
  createRoleRoutes('facility-admin-dashboard', ROLES.FACILITY_ADMIN, [
    { index: true, element: <AdminDashboardPage /> },
    { path: 'requests', element: <RequestsPage /> },
    { path: 'overtime', element: <OvertimePage /> },
    ...staffRoutes,
    { path: 'timesheets', element: <TimesheetsPage /> },
    { path: 'activity', element: <ActivityPage /> },
    { path: 'settings', element: <SettingsPage /> },
    workforceToolRoutes,
  ]),
  createRoleRoutes('facility-director-dashboard', ROLES.FACILITY_DIRECTOR, [
    { index: true, element: <DirectorDashboardPage /> },
    { path: 'overtime', element: <OvertimePage /> },
    ...staffRoutes,
  ]),
  createRoleRoutes('facility-supervisor-dashboard', ROLES.FACILITY_SUPERVISOR, [
    { index: true, element: <SupervisorDashboardPage /> },
    { path: 'requests', element: <RequestsPage /> },
  ]),
];
