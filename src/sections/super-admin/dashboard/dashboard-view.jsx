import dayjs from 'dayjs';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { pluralize } from 'src/utils/facility';
import { fPercent } from 'src/utils/format-number';

import { selectUser } from 'src/store/slices/userSlice';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetDashboardQuery } from 'src/store/api/super-admin-api';
import { DASHBOARD_PERIOD, DASHBOARD_PERIOD_OPTIONS } from 'src/constants/dashboard';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { Reveal } from './reveal';
import { AttentionCard } from './attention-card';
import { KpiCard } from './kpi-card';
import { ChangeLabel } from './change-label';
import { OnShiftCard } from './on-shift-card';
import { TodayShiftsCard } from './today-shifts-card';
import { GapHeatmapCard } from './gap-heatmap-card';
import { StaffingTrendCard } from './staffing-trend-card';
import { RecentActivityCard } from './recent-activity-card';
import { FacilityRankingCard } from './facility-ranking-card';
import { PendingInvitationsCard } from './pending-invitations-card';
import { getGreeting, getFillRate, getRateChange, getCountChange } from './utils';

const getSummary = ({ today }) => {
  if (!today.total) return 'No shifts are published for today.';
  const affected = today.facilities.filter(({ coverage }) => coverage.open).length;
  const filled = `${today.filled} of ${today.total} positions are filled today`;
  return affected ? `${filled}. ${pluralize(affected, 'facility still has', 'facilities still have')} open shifts.` : `${filled}. Every facility is fully staffed.`;
};

const WIDE = '@media (min-width: 1400px)';

const getKpis = ({ totals, previousTotals, trend } = {}) => {
  const scheduled = (trend ?? []).filter(({ total }) => total);

  return [
    {
      title: 'Coverage',
      icon: 'solar:shield-check-bold-duotone',
      value: totals ? getFillRate(totals) : null,
      format: fPercent,
      values: scheduled.map(getFillRate),
      change: totals && <ChangeLabel change={getRateChange(totals, previousTotals)} unit=" pts" isUpGood steadyBelow={0.5} />,
    },
    {
      title: 'Unfilled',
      icon: 'solar:user-cross-bold-duotone',
      value: totals?.open ?? null,
      values: scheduled.map(({ open, total }) => open / total),
      change: totals && <ChangeLabel change={getCountChange(totals.open, previousTotals?.open)} />,
    },
    {
      title: 'Call-outs',
      icon: 'solar:phone-calling-bold-duotone',
      value: totals?.callOuts ?? null,
      values: scheduled.map(({ callOuts, total }) => callOuts / total),
      change: totals && <ChangeLabel change={getCountChange(totals.callOuts, previousTotals?.callOuts)} />,
    },
  ];
};

export function DashboardView() {
  const user = useSelector(selectUser);
  const [period, setPeriod] = useState(DASHBOARD_PERIOD.LAST_30_DAYS);
  const { data, error, isLoading, isFetching, refetch } = useGetDashboardQuery({ date: dayjs().format('YYYY-MM-DD'), period });

  const periodLabel = DASHBOARD_PERIOD_OPTIONS.find(({ value }) => value === period).label.toLowerCase();
  const reportProps = { report: data?.period, periodLabel, isLoading };

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    return (
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 1.5, sm: 3 },
          transition: 'opacity 0.25s',
          opacity: isFetching && !isLoading ? 0.6 : 1,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(12, minmax(0, 1fr))' },
        }}
      >
        <Reveal sx={{ gridColumn: { md: 'span 6', lg: 'span 3' } }}>
          <OnShiftCard shiftBoard={data?.shiftBoard} isLoading={isLoading} />
        </Reveal>
        {getKpis(data?.period).map((kpi, index) => (
          <Reveal key={kpi.title} order={index + 1} sx={{ gridColumn: { md: 'span 6', lg: 'span 3' } }}>
            <KpiCard {...kpi} isLoading={isLoading} />
          </Reveal>
        ))}

        <Reveal order={2} sx={{ gridColumn: { md: 'span 12', lg: 'span 8' } }}>
          <StaffingTrendCard {...reportProps} />
        </Reveal>
        <Reveal order={3} sx={{ gridColumn: { md: 'span 12', lg: 'span 4' } }}>
          <TodayShiftsCard shiftBoard={data?.shiftBoard} isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
          <GapHeatmapCard {...reportProps} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
          <FacilityRankingCard data={data} periodLabel={periodLabel} isLoading={isLoading} />
        </Reveal>

        <Reveal sx={{ gridColumn: { md: 'span 6' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <AttentionCard data={data} isLoading={isLoading} />
        </Reveal>
        <Reveal order={1} sx={{ gridColumn: { md: 'span 6' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <PendingInvitationsCard invitations={data?.pendingInvitations} byStatus={data?.invitations.byStatus} isLoading={isLoading} />
        </Reveal>
        <Reveal order={2} sx={{ gridColumn: { md: 'span 12' }, [WIDE]: { gridColumn: 'span 4' } }}>
          <RecentActivityCard activity={data?.recentActivity} isLoading={isLoading} />
        </Reveal>
      </Box>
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
              <TextField
                select
                size="small"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                SelectProps={{ SelectDisplayProps: { 'aria-label': 'Reporting period' } }}
                sx={{ minWidth: { xs: 140, sm: 168 }, borderRadius: 1, bgcolor: 'background.paper', flexGrow: { xs: 1, sm: 0 } }}
              >
                {DASHBOARD_PERIOD_OPTIONS.map(({ value, label }) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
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
