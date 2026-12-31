import { useMemo } from 'react';

import { Label } from 'src/components/label';

import { useFacilityAccess } from 'src/auth/hooks';

import { DashboardLayout } from './dashboard';
import { TaskPopover } from './components/task-popover';
import { getFacilityNav, getFacilityAccountNav } from './config-nav-facility';

export function FacilityLayout({ children }) {
  const { paths, counts, canDecideRequests } = useFacilityAccess();

  const data = useMemo(() => {
    if (!paths) return { nav: [], account: [] };

    const nav = getFacilityNav({ paths, canDecideRequests }).map((group) => ({
      ...group,
      items: group.items.map(({ countKey, ...item }) => ({ ...item, info: counts?.[countKey] ? <Label color="primary">{counts[countKey]}</Label> : undefined })),
    }));

    return { nav, account: getFacilityAccountNav({ paths }), headerActions: <TaskPopover /> };
  }, [paths, counts, canDecideRequests]);

  return <DashboardLayout data={data}>{children}</DashboardLayout>;
}
