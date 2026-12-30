import { useMemo } from 'react';

import { useGetTaskCountsQuery } from 'src/store/api/facility-admin-api';

import { Label } from 'src/components/label';

import { DashboardLayout } from './dashboard';
import { TaskPopover } from './components/task-popover';
import { navDataFacilityAdmin, accountDataFacilityAdmin } from './config-nav-facility-admin';

export function FacilityAdminLayout({ children }) {
  const { data: counts } = useGetTaskCountsQuery();

  const nav = useMemo(
    () =>
      navDataFacilityAdmin.map((group) => ({
        ...group,
        items: group.items.map(({ countKey, ...item }) => ({ ...item, info: counts?.[countKey] ? <Label color="primary">{counts[countKey]}</Label> : undefined })),
      })),
    [counts]
  );

  return <DashboardLayout data={{ nav, account: accountDataFacilityAdmin, headerActions: <TaskPopover counts={counts} /> }}>{children}</DashboardLayout>;
}
