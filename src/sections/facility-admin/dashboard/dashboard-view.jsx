import dayjs from 'dayjs';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { pluralize } from 'src/utils/facility';
import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { selectUser } from 'src/store/slices/userSlice';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetFacilityDashboardQuery } from 'src/store/api/facility-admin-api';
import { DASHBOARD_PERIOD, DASHBOARD_PERIOD_OPTIONS } from 'src/constants/dashboard';
import { SLOT_STATUS, REQUEST_TYPE_LABELS, SLOT_STATUS_OPTIONS } from 'src/constants/workforce';

import {
  KpiCard,
  getGreeting,
  OnShiftCard,
  PeriodSelect,
  AttentionCard,
  DashboardGrid,
  GapHeatmapCard,
  TodayShiftsCard,
  getStaffingKpis,
  StaffingTrendCard,
  RecentActivityCard,
} from 'src/sections/dashboard';

import { Iconify } from 'src/components/iconify';
import { IconTile } from 'src/components/icon-tile';
import { PageHeader } from 'src/components/page-header';
import { StatusLabel } from 'src/components/status-label';
import { ErrorContent } from 'src/components/error-content';
import { InitialsAvatar } from 'src/components/initials-avatar';
import { Reveal } from 'src/components/reveal';

import { TaskCard } from './task-card';
import { RequestDialog } from '../requests';
import { PositionDialog } from '../schedule';
import { QuickTools } from './quick-tools';
import { DailyCoverageCard } from './daily-coverage-card';

const { schedule, coverage, requests, overtime, alerts, credentials, timesheets, activity } = paths.facilityAdmin;

const getSummary = ({ today }) => {
  if (!today.total) return 'No shifts are published for today.';
  const filled = `${today.filled} of ${today.total} positions are filled today`;
  return today.open ? `${filled}. ${pluralize(today.open, 'position still needs', 'positions still need')} cover.` : `${filled}. You’re fully staffed.`;
};

const getAttentionItems = ({ today, workload }) => [
  { label: 'Unfilled positions today', value: today.open, icon: 'solar:user-cross-bold-duotone', href: schedule },
  { label: 'Drafts to publish', value: workload.draftShifts, icon: 'solar:pen-new-square-bold-duotone', href: schedule },
  { label: 'Staff requests to review', value: workload.pendingRequests, icon: 'solar:inbox-bold-duotone', href: requests },
  { label: 'Approved overtime to publish', value: workload.overtimeToPublish, icon: 'solar:clock-circle-bold-duotone', href: overtime },
  { label: 'Timesheets to review', value: workload.timesheetsAwaitingReview, icon: 'solar:document-text-bold-duotone', href: timesheets },
  { label: 'Credentials expiring', value: workload.credentialsDue, icon: 'solar:diploma-verified-bold-duotone', href: credentials },
  { label: 'Backup alerts waiting', value: workload.openAlerts, icon: 'solar:bell-bing-bold-duotone', href: alerts },
];

export function DashboardView() {
  const user = useSelector(selectUser);
  const [period, setPeriod] = useState(DASHBOARD_PERIOD.LAST_30_DAYS);
  const [coverageDate, setCoverageDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const { data, error, isLoading, isFetching, refetch } = useGetFacilityDashboardQuery({ date: dayjs().format('YYYY-MM-DD'), period });

  const periodLabel = DASHBOARD_PERIOD_OPTIONS.find(({ value }) => value === period).label.toLowerCase();
  const reportProps = { report: data?.period, periodLabel, isLoading };

  const openShifts = data?.openShifts.items.map((slot) => ({
    id: slot.id,
    avatar: <IconTile icon={slot.status === SLOT_STATUS.CALL_OUT ? 'solar:phone-calling-bold-duotone' : 'solar:user-cross-bold-duotone'} />,
    title: formatShiftPlace(slot.shift),
    description: formatShiftDate(slot.shift),
    label: <StatusLabel status={slot.status} options={SLOT_STATUS_OPTIONS} />,
    onClick: () => setSelectedSlot(slot),
  }));

  const pendingRequests = data?.pendingRequests.map((request) => ({
    id: request._id,
    avatar: <InitialsAvatar name={request.staffName} />,
    title: request.staffName,
    description: [REQUEST_TYPE_LABELS[request.type], request.shift && formatShiftDate(request.shift)].filter(Boolean).join(', '),
    onClick: () => setSelectedRequest(request),
  }));

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    return (
      <DashboardGrid isUpdating={isFetching && !isLoading}>
        <Reveal sx={{ gridColumn: { md: 'span 6', lg: 'span 3' } }}>
          <OnShiftCard shiftBoard={data?.shiftBoard} isLoading={isLoading} />
        </Reveal>
        {getStaffingKpis(data?.period).map((kpi, index) => (
          <Reveal key={kpi.title} order={index + 1} sx={{ gridColumn: { md: 'span 6', lg: 'span 3' } }}>
            <KpiCard {...kpi} isLoading={isLoading} />
          </Reveal>
        ))}

        <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
          <TaskCard
            title="Open shifts"
            subheader={data ? `${pluralize(data.openShifts.total, 'position')} to fill in the next 7 days` : 'Next 7 days'}
            href={coverage}
            items={openShifts}
            emptyTitle="Every shift is covered"
            isLoading={isLoading}
          />
        </Reveal>
        <Reveal order={2} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
          <AttentionCard items={data && getAttentionItems(data)} subheader="Items waiting on you" isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 8' } }}>
          <StaffingTrendCard {...reportProps} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 4' } }}>
          <TodayShiftsCard shiftBoard={data?.shiftBoard} subheader="Positions filled per shift" href={schedule} isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
          <GapHeatmapCard {...reportProps} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
          <DailyCoverageCard date={coverageDate} onDateChange={setCoverageDate} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 6' } }}>
          <TaskCard title="Staff requests" subheader="Waiting for your decision" href={requests} items={pendingRequests} emptyTitle="All caught up" isLoading={isLoading} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 6' } }}>
          <RecentActivityCard subheader="Latest changes at your facility" href={activity} activity={data?.recentActivity} isLoading={isLoading} />
        </Reveal>
      </DashboardGrid>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <DashboardContent maxWidth="xl">
        <PageHeader
          eyebrow={`${user.facility.name}, ${dayjs().format('dddd, D MMMM')}`}
          title={`${getGreeting()}, ${user.displayName.split(' ')[0]}`}
          description={data ? getSummary(data) : 'Loading today’s staffing…'}
          onRefresh={refetch}
          isRefreshing={isFetching}
          action={
            <>
              <PeriodSelect value={period} onChange={setPeriod} />
              <Button component={RouterLink} href={schedule} variant="contained" color="primary" startIcon={<Iconify icon="solar:calendar-bold" />}>
                View schedule
              </Button>
            </>
          }
        />
        <QuickTools credentialsDue={data?.workload.credentialsDue} />
        {renderContent()}
      </DashboardContent>

      {selectedSlot && <PositionDialog slot={selectedSlot} onClose={() => setSelectedSlot(null)} />}
      {selectedRequest && <RequestDialog request={selectedRequest} onClose={() => setSelectedRequest(null)} />}
    </MotionConfig>
  );
}
