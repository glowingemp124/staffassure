import dayjs from 'dayjs';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { pluralize } from 'src/utils/facility';

import { selectUser } from 'src/store/slices/userSlice';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetDashboardQuery } from 'src/store/api/super-admin-api';
import { FACILITY_STATUS } from 'src/constants/facility';
import { DASHBOARD_PERIOD, DASHBOARD_PERIOD_OPTIONS } from 'src/constants/dashboard';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';
import { Reveal } from 'src/components/reveal';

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

import { FacilityRankingCard } from './facility-ranking-card';
import { PendingInvitationsCard } from './pending-invitations-card';

const getSummary = ({ today }) => {
  if (!today.total) return 'No shifts are published for today.';
  const affected = today.facilities.filter(({ coverage }) => coverage.open).length;
  const filled = `${today.filled} of ${today.total} positions are filled today`;
  return affected ? `${filled}. ${pluralize(affected, 'facility still has', 'facilities still have')} open shifts.` : `${filled}. Every facility is fully staffed.`;
};

const WIDE = '@media (min-width: 1400px)';

const { operations, facilities } = paths.superAdmin;

const getAttentionItems = ({ today, workload, facilities: { byStatus } }) => [
  { label: 'Unfilled positions today', value: today.open, icon: 'solar:user-cross-bold-duotone', href: operations.root },
  { label: 'Call-outs today', value: today.callOuts, icon: 'solar:phone-calling-bold-duotone', href: operations.root },
  { label: 'Pending staff requests', value: workload.pendingRequests, icon: 'solar:inbox-bold-duotone', href: operations.root },
  { label: 'Overtime to approve', value: workload.pendingOvertime, icon: 'solar:clock-circle-bold-duotone', href: operations.root },
  { label: 'Timesheets to review', value: workload.timesheetsAwaitingReview, icon: 'solar:document-text-bold-duotone', href: operations.root },
  { label: 'Facilities awaiting admin', value: byStatus[FACILITY_STATUS.AWAITING_ADMIN] ?? 0, icon: 'solar:buildings-2-bold-duotone', href: facilities.root },
];

export function DashboardView() {
  const user = useSelector(selectUser);
  const [period, setPeriod] = useState(DASHBOARD_PERIOD.LAST_30_DAYS);
  const { data, error, isLoading, isFetching, refetch } = useGetDashboardQuery({ date: dayjs().format('YYYY-MM-DD'), period });

  const periodLabel = DASHBOARD_PERIOD_OPTIONS.find(({ value }) => value === period).label.toLowerCase();
  const reportProps = { report: data?.period, periodLabel, isLoading };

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

        <Reveal order={2} sx={{ gridColumn: { md: 'span 12', lg: 'span 8' } }}>
          <StaffingTrendCard {...reportProps} />
        </Reveal>
        <Reveal order={3} sx={{ gridColumn: { md: 'span 12', lg: 'span 4' } }}>
          <TodayShiftsCard shiftBoard={data?.shiftBoard} subheader="Positions filled across active facilities" href={operations.root} isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
          <GapHeatmapCard {...reportProps} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
          <FacilityRankingCard data={data} periodLabel={periodLabel} isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 6' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <AttentionCard items={data && getAttentionItems(data)} subheader="Open items across active facilities" isLoading={isLoading} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 6' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <PendingInvitationsCard invitations={data?.pendingInvitations} byStatus={data?.invitations.byStatus} isLoading={isLoading} />
        </Reveal>
        <Reveal order={2} sx={{ gridColumn: { md: 'span 12' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <RecentActivityCard subheader="Latest changes on the platform" href={paths.superAdmin.activity} activity={data?.recentActivity} isLoading={isLoading} />
        </Reveal>
      </DashboardGrid>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <DashboardContent maxWidth="xl">
        <PageHeader
          eyebrow={dayjs().format('dddd, D MMMM')}
          title={`${getGreeting()}, ${user.displayName}`}
          description={data ? getSummary(data) : 'Loading today’s staffing…'}
          onRefresh={refetch}
          isRefreshing={isFetching}
          action={
            <>
              <PeriodSelect value={period} onChange={setPeriod} />
              <Button component={RouterLink} href={paths.superAdmin.facilities.new} variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />}>
                Add facility
              </Button>
            </>
          }
        />
        {renderContent()}
      </DashboardContent>
    </MotionConfig>
  );
}
