import dayjs from 'dayjs';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useSelector } from 'react-redux';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

import { RouterLink } from 'src/routes/components';

import { fDate, today } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { DASHBOARD_PERIOD } from 'src/constants/dashboard';
import { selectUser } from 'src/store/slices/userSlice';
import { useGetDailyCoverageQuery, useGetFacilityDashboardQuery } from 'src/store/api/facility-admin-api';

import { getGreeting, DashboardGrid, GapHeatmapCard, TodayShiftsCard, StaffingTrendCard } from 'src/sections/dashboard';

import { Reveal } from 'src/components/reveal';
import { Iconify } from 'src/components/iconify';
import { StatCardGrid } from 'src/components/stat-card';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { useFacilityAccess } from 'src/auth/hooks';

import { DateSelect } from '../components';
import { DailyCoverageCard } from './daily-coverage-card';

const getDescription = ({ isScheduled, totals }, date) => {
  const day = date === today('YYYY-MM-DD') ? 'today' : `on ${fDate(date, 'ddd, D MMM')}`;
  if (!isScheduled) return `Nothing is scheduled ${day}.`;
  return `${totals.filled} of ${totals.total} positions are filled ${day}.`;
};

/**
 * Dashboard shared by the Director and Supervisor: staffing for one chosen date.
 * `getStats` returns the top cards and `renderMain` the role's own task list.
 */
export function RoleDashboard({ getStats, renderMain }) {
  const user = useSelector(selectUser);
  const { paths, counts } = useFacilityAccess();
  const [date, setDate] = useState(today('YYYY-MM-DD'));
  const coverage = useGetDailyCoverageQuery(date);
  const dashboard = useGetFacilityDashboardQuery({ date: today('YYYY-MM-DD'), period: DASHBOARD_PERIOD.LAST_30_DAYS });

  const isLoading = !coverage.data || !dashboard.data || !counts;
  const isFetching = coverage.isFetching || dashboard.isFetching;
  const error = coverage.error ?? dashboard.error;
  const content = { date, daily: coverage.data, dashboard: dashboard.data, isLoading };
  const reportProps = { report: dashboard.data?.period, periodLabel: 'last 30 days', isLoading };

  const refetch = () => {
    coverage.refetch();
    dashboard.refetch();
  };

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    return (
      <>
        <StatCardGrid stats={getStats({ ...content, counts })} isLoading={isLoading} />
        <DashboardGrid isUpdating={isFetching && !isLoading}>
          <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
            <Stack spacing={{ xs: 1.5, sm: 3 }} sx={{ height: 1, minWidth: 0, '& > *': { minWidth: 0, maxWidth: 1 }, '& > :first-of-type': { flexGrow: 1 } }}>
              {renderMain(content)}
              <DailyCoverageCard date={date} onDateChange={setDate} />
            </Stack>
          </Reveal>
          <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
            <TodayShiftsCard title="Shift coverage" subheader={fDate(date, 'dddd, D MMMM')} shiftBoard={coverage.data} href={`${paths.schedule}?date=${date}`} isLoading={isLoading} />
          </Reveal>
          <Reveal sx={{ gridColumn: { md: 'span 12', lg: 'span 7' } }}>
            <StaffingTrendCard {...reportProps} />
          </Reveal>
          <Reveal order={1} sx={{ gridColumn: { md: 'span 12', lg: 'span 5' } }}>
            <GapHeatmapCard {...reportProps} />
          </Reveal>
        </DashboardGrid>
      </>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <DashboardContent maxWidth="xl">
        <PageHeader
          eyebrow={`${user.facility.name}, ${dayjs().format('dddd, D MMMM')}`}
          title={`${getGreeting()}, ${user.displayName.split(' ')[0]}`}
          description={coverage.data ? getDescription(coverage.data, date) : 'Loading staffing…'}
          onRefresh={refetch}
          isRefreshing={isFetching}
          action={
            <>
              <DateSelect value={date} onChange={setDate} />
              <Button component={RouterLink} href={`${paths.schedule}?date=${date}`} variant="contained" color="primary" startIcon={<Iconify icon="solar:calendar-bold" />}>
                View schedule
              </Button>
            </>
          }
        />
        {renderContent()}
      </DashboardContent>
    </MotionConfig>
  );
}
