import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { selectIsPeeking } from 'src/store/slices/userSlice';

import { Label } from 'src/components/label';

import { useFacilityAccess } from 'src/auth/hooks';

import { DashboardLayout } from './dashboard';
import { PeekBar } from './components/peek-bar';
import { TaskPopover } from './components/task-popover';
import { getFacilityNav, getFacilityAccountNav } from './config-nav-facility';

export function FacilityLayout({ children }) {
  const { paths, counts, canDecideRequests } = useFacilityAccess();

  const isPeeking = useSelector(selectIsPeeking);

  const data = useMemo(() => {
    if (!paths) return { nav: [], account: [] };

    const nav = getFacilityNav({ paths, canDecideRequests }).map((group) => ({
      ...group,
      items: group.items.map(({ countKey, ...item }) => ({ ...item, info: counts?.[countKey] ? <Label color="primary">{counts[countKey]}</Label> : undefined })),
    }));

    return { nav, account: getFacilityAccountNav({ paths, isPeeking }), headerActions: <TaskPopover />, topArea: isPeeking && <PeekBar /> };
  }, [paths, counts, isPeeking, canDecideRequests]);

  return <DashboardLayout data={data}>{children}</DashboardLayout>;
}
