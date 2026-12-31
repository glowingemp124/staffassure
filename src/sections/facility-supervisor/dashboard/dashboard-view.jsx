import { useState } from 'react';

import Stack from '@mui/material/Stack';

import { useRouter } from 'src/routes/hooks';

import { pluralize } from 'src/utils/facility';
import { formatShiftPlace } from 'src/utils/workforce';

import { SLOT_STATUS, COVERAGE_STATUS, SLOT_STATUS_OPTIONS } from 'src/constants/workforce';

import { Label } from 'src/components/label';
import { IconTile } from 'src/components/icon-tile';
import { StatusLabel } from 'src/components/status-label';

import { useFacilityAccess } from 'src/auth/hooks';

import { PositionDialog } from '../../facility-admin/schedule';
import { TaskCard, RoleDashboard } from '../../facility-admin/dashboard';

const MAX_GAPS = 4;

export function DashboardView() {
  const router = useRouter();
  const { paths, canRecordCallOuts } = useFacilityAccess();
  const [selectedSlot, setSelectedSlot] = useState(null);

  const callOutsPath = `${paths.coverage}?status=${COVERAGE_STATUS.CALL_OUT}`;

  const getStats = ({ date, daily, counts }) => {
    const openSchedule = () => router.push(`${paths.schedule}?date=${date}`);

    return [
      { title: 'Shift vacancies', value: daily?.totals.open, icon: 'solar:user-cross-bold', color: 'warning', onClick: openSchedule },
      { title: 'Call-outs', value: daily?.gaps.filter(({ callOut }) => callOut).length, icon: 'solar:phone-calling-bold', color: 'error', onClick: () => router.push(callOutsPath) },
      { title: 'Published', value: daily && `${daily.totals.filled} / ${daily.totals.total}`, icon: 'solar:check-circle-bold', color: 'success', onClick: openSchedule },
      { title: 'All open positions', value: counts?.openPositions, icon: 'solar:shield-check-bold-duotone', color: 'primary', onClick: () => router.push(paths.coverage) },
    ];
  };

  const renderCoverageWatch = ({ daily, isLoading }) => {
    const gaps = daily?.gaps.filter(({ staff }) => !staff) ?? [];

    return (
      <TaskCard
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <span>Coverage watch</span>
            <Label color={canRecordCallOuts ? 'success' : 'default'}>{canRecordCallOuts ? 'Call-outs enabled' : 'View only'}</Label>
          </Stack>
        }
        subheader={`${pluralize(gaps.length, 'position')} without cover`}
        href={callOutsPath}
        linkLabel="View call-outs"
        emptyTitle="Every position is covered"
        isLoading={isLoading}
        items={gaps.slice(0, MAX_GAPS).map((slot) => ({
          id: slot.id,
          avatar: <IconTile icon={slot.status === SLOT_STATUS.CALL_OUT ? 'solar:phone-calling-bold-duotone' : 'solar:user-cross-bold-duotone'} />,
          title: formatShiftPlace(slot.shift),
          description: `${slot.shift.name} shift, ${slot.shift.time}`,
          label: <StatusLabel status={slot.status} options={SLOT_STATUS_OPTIONS} />,
          onClick: () => setSelectedSlot(slot),
        }))}
      />
    );
  };

  return (
    <>
      <RoleDashboard getStats={getStats} renderMain={renderCoverageWatch} />
      {selectedSlot && <PositionDialog slot={selectedSlot} onClose={() => setSelectedSlot(null)} />}
    </>
  );
}
