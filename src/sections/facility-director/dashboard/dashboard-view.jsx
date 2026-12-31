import { useState } from 'react';

import { useRouter } from 'src/routes/hooks';

import { pluralize } from 'src/utils/facility';
import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { COVERAGE_STATUS, REQUEST_STATUS_OPTIONS } from 'src/constants/workforce';

import { StatusLabel } from 'src/components/status-label';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { useFacilityAccess } from 'src/auth/hooks';

import { RequestDialog } from '../../facility-admin/requests';
import { TaskCard, RoleDashboard } from '../../facility-admin/dashboard';

export function DashboardView() {
  const router = useRouter();
  const { paths } = useFacilityAccess();
  const [selectedRequest, setSelectedRequest] = useState(null);

  const getStats = ({ date, daily, counts }) => [
    { title: 'Overtime reviews', value: counts?.pendingOvertime, icon: 'solar:clock-circle-bold-duotone', color: 'primary', onClick: () => router.push(paths.overtime) },
    { title: 'Shift vacancies', value: daily?.totals.open, icon: 'solar:user-cross-bold', color: 'warning', onClick: () => router.push(`${paths.schedule}?date=${date}`) },
    {
      title: 'Call-outs',
      value: daily?.gaps.filter(({ callOut }) => callOut).length,
      icon: 'solar:phone-calling-bold',
      color: 'error',
      onClick: () => router.push(`${paths.coverage}?status=${COVERAGE_STATUS.CALL_OUT}`),
    },
    { title: 'Staff requests', value: counts?.pendingRequests, icon: 'solar:inbox-bold-duotone', color: 'info' },
  ];

  const renderOvertime = ({ dashboard, isLoading }) => (
    <TaskCard
      title="Overtime decisions"
      subheader={dashboard ? `${pluralize(dashboard.workload.pendingOvertime, 'request')} waiting for you` : 'Waiting for you'}
      href={paths.overtime}
      linkLabel="Review all"
      emptyTitle="No overtime to review"
      isLoading={isLoading}
      items={dashboard?.overtimeRequests.map((request) => ({
        id: request._id,
        avatar: <InitialsAvatar name={request.staffName} />,
        title: request.staffName,
        description: request.shift && `${formatShiftDate(request.shift)}, ${formatShiftPlace(request.shift)}`,
        label: <StatusLabel status={request.status} options={REQUEST_STATUS_OPTIONS} />,
        onClick: () => setSelectedRequest(request),
      }))}
    />
  );

  return (
    <>
      <RoleDashboard getStats={getStats} renderMain={renderOvertime} />
      {selectedRequest && <RequestDialog request={selectedRequest} onClose={() => setSelectedRequest(null)} />}
    </>
  );
}
