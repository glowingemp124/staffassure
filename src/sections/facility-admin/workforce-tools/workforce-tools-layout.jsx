import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

const { onboarding, alerts, employeeApp, availability, credentials, attendance, permissions, shiftLengths } = paths.facilityAdmin;

const TOOLS = [
  { label: 'Onboarding', href: onboarding },
  { label: 'Backup alerts', href: alerts },
  { label: 'Mobile preview', href: employeeApp },
  { label: 'Availability', href: availability },
  { label: 'Credentials', href: credentials },
  { label: 'Attendance', href: attendance },
  { label: 'Permissions', href: permissions },
  { label: 'Shift lengths', href: shiftLengths },
];

export function WorkforceToolsLayout() {
  const pathname = usePathname();
  const active = TOOLS.find(({ href }) => pathname.startsWith(href))?.href ?? false;

  return (
    <>
      <DashboardContent maxWidth="xl" sx={{ pb: { xs: 2, sm: 3 }, flex: '0 0 auto' }}>
        <Tabs variant="scrollable" allowScrollButtonsMobile value={active} aria-label="Workforce tools">
          {TOOLS.map(({ label, href }) => (
            <Tab key={href} component={RouterLink} href={href} value={href} label={label} />
          ))}
        </Tabs>
      </DashboardContent>
      <Suspense fallback={<LoadingScreen />}>
        <Outlet />
      </Suspense>
    </>
  );
}
