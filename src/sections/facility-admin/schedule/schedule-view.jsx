import dayjs from 'dayjs';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import GlobalStyles from '@mui/material/GlobalStyles';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';

import { fDate, today } from 'src/utils/format-time';

import { SHIFTS } from 'src/constants/facility';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetScheduleQuery } from 'src/store/api/facility-admin-api';
import { SLOT_STATUS, SLOT_STATUS_OPTIONS } from 'src/constants/workforce';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { StatCardGrid } from 'src/components/stat-card';
import { PageHeader } from 'src/components/page-header';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { SegmentedControl } from 'src/components/segmented-control';

import { useFacilityAccess } from 'src/auth/hooks';

import { FloorDialog } from '../components';
import { CopyPeriodDialog } from './copy-period-dialog';
import { PublishDialog } from './publish-dialog';
import { ScheduleBoard } from './schedule-board';
import { PositionDialog } from './position-dialog';
import { ScheduleDayList } from './schedule-day-list';

const ALL_UNITS = 'all';

const PRINT_STYLES = {
  '@media print': {
    '@page': { size: 'landscape', margin: '10mm' },
    'body *': { visibility: 'hidden' },
    '#schedule-board, #schedule-board *': { visibility: 'visible' },
    '#schedule-board': { position: 'absolute', inset: '0 0 auto 0', boxShadow: 'none', zoom: 0.62 },
    '#schedule-board, #schedule-board [class*="simplebar"], #schedule-board .MuiCard-root': { height: 'auto !important', maxHeight: 'none !important', overflow: 'visible !important' },
    '#schedule-board [class*="simplebar-mask"], #schedule-board [class*="simplebar-offset"]': { position: 'static !important' },
    '#schedule-board [class*="simplebar-placeholder"], #schedule-board [class*="simplebar-track"]': { display: 'none !important' },
    'main > :not(:has(#schedule-board))': { display: 'none' },
    '#schedule-board table': { minWidth: '0 !important' },
  },
};

const SHIFT_OPTIONS = SHIFTS.map((label, value) => ({ label, value }));

const shiftWeek = (date, weeks) => dayjs(date).add(weeks, 'week').format('YYYY-MM-DD');

export function ScheduleView() {
  const { canManage } = useFacilityAccess();
  const isPhone = useResponsive('down', 'sm');
  const publishDialog = useBoolean();
  const copyDialog = useBoolean();
  const floorDialog = useBoolean();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSlot, setSelectedSlot] = useState(null);

  const requested = searchParams.get('date');
  const date = requested && dayjs(requested).isValid() ? requested : today('YYYY-MM-DD');
  const { data, error, isLoading, isFetching, refetch } = useGetScheduleQuery({ date });

  const shiftIndex = SHIFTS[searchParams.get('shift')] ? Number(searchParams.get('shift')) : 0;
  const unitId = data?.units.find(({ id }) => id === searchParams.get('unit'))?.id ?? ALL_UNITS;

  const setParam = (name, value) =>
    setSearchParams(
      (params) => {
        params.set(name, value);
        return params;
      },
      { replace: true }
    );
  const setDate = (value) => setParam('date', value);

  const units = (data?.units ?? []).filter(({ id }) => unitId === ALL_UNITS || id === unitId);
  const slots = (data?.slots ?? []).filter((slot) => slot.shiftIndex === shiftIndex && (unitId === ALL_UNITS || slot.unitId === unitId)).map((slot) => ({ ...slot, canAssign: canManage }));
  const countByStatus = (status) => slots.filter((slot) => slot.status === status).length;

  const draftCount = data?.draftCount ?? 0;
  const stats = [
    { title: 'Published', value: `${countByStatus(SLOT_STATUS.PUBLISHED)} / ${slots.length}`, icon: 'solar:check-circle-bold', color: 'success' },
    { title: 'Open positions', value: slots.filter(({ staff }) => !staff).length, icon: 'solar:user-cross-bold', color: 'warning' },
    { title: 'Call-outs', value: slots.filter(({ callOut }) => callOut).length, icon: 'solar:phone-calling-bold', color: 'error' },
    { title: canManage ? 'Drafts to publish' : 'Drafts', value: draftCount, icon: 'solar:pen-new-square-bold-duotone', color: 'info', onClick: canManage && draftCount ? publishDialog.onTrue : undefined },
  ];

  const renderToolbar = () => (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1.5, sm: 2 }} alignItems={{ md: 'center' }} justifyContent="space-between" sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ ml: { sm: -1 } }}>
        <IconButton aria-label="Previous week" onClick={() => setDate(shiftWeek(data.weekStart, -1))}>
          <Iconify icon="eva:arrow-ios-back-fill" />
        </IconButton>
        <Typography variant="h6" component="h2" sx={{ minWidth: { sm: 170 }, textAlign: 'center', flexGrow: { xs: 1, sm: 0 } }}>
          {fDate(data.days[0].date, 'D MMM')} – {fDate(data.days[6].date, 'D MMM')}
        </Typography>
        <IconButton aria-label="Next week" onClick={() => setDate(shiftWeek(data.weekStart, 1))}>
          <Iconify icon="eva:arrow-ios-forward-fill" />
        </IconButton>
        <Button size="small" color="inherit" onClick={() => setDate(today('YYYY-MM-DD'))}>
          This week
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
        <Box sx={{ '& > [role="group"]': { width: { xs: 1, sm: 'auto' } }, '& button': { flexGrow: { xs: 1, sm: 0 } } }}>
          <SegmentedControl label="Shift" options={SHIFT_OPTIONS} value={shiftIndex} onChange={(value) => setParam('shift', value)} />
        </Box>
        <TextField
          select
          size="small"
          value={unitId}
          onChange={(event) => setParam('unit', event.target.value)}
          SelectProps={{ SelectDisplayProps: { 'aria-label': 'Unit' } }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value={ALL_UNITS}>All units</MenuItem>
          {data.units.map(({ id, name }) => (
            <MenuItem key={id} value={id}>
              {name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </Stack>
  );

  const renderLegend = () => (
    <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ p: { xs: 2, sm: 2.5 }, rowGap: 1, columnGap: 2.5 }}>
      {SLOT_STATUS_OPTIONS.map(({ value, label, color }) => (
        <Stack key={value} direction="row" alignItems="center" spacing={0.75}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color === 'default' ? 'grey.400' : `${color}.main` }} />
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );

  const renderBoard = () => {
    if (!slots.length) return <EmptyContent title="Not scheduled yet" description="The schedule covers the current pay period and the next one." sx={{ py: 10 }} />;
    const Board = isPhone ? ScheduleDayList : ScheduleBoard;
    return <Board days={data.days} units={units} slots={slots} onSelect={setSelectedSlot} />;
  };

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (isLoading) return <Skeleton variant="rounded" height={560} />;

    return (
      <Card id="schedule-board" sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.2s' }}>
        {renderToolbar()}
        {renderBoard()}
        {!!slots.length && renderLegend()}
      </Card>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <GlobalStyles styles={PRINT_STYLES} />
      <PageHeader
        title="Schedule"
        label={!canManage && <Label>View only</Label>}
        description={canManage ? 'Assign staff, record call-outs and publish each week.' : 'See who is working each shift and where cover is needed.'}
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          <>
            {canManage && (
              <Button variant="outlined" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />} onClick={floorDialog.onTrue}>
                Add floor
              </Button>
            )}
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="solar:printer-bold" />}
              onClick={() => window.print()}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Print
            </Button>
            {canManage && (
              <>
                <Button variant="outlined" color="inherit" startIcon={<Iconify icon="solar:copy-bold" />} onClick={copyDialog.onTrue}>
                  Copy period
                </Button>
                <Button variant="contained" color="primary" disabled={!draftCount} startIcon={<Iconify icon="solar:plain-bold" />} onClick={publishDialog.onTrue}>
                  {draftCount ? `Publish ${draftCount}` : 'Publish'}
                </Button>
              </>
            )}
          </>
        }
      />

      <StatCardGrid stats={stats} isLoading={isLoading} />
      {renderContent()}

      {selectedSlot && <PositionDialog slot={selectedSlot} onClose={() => setSelectedSlot(null)} />}
      {floorDialog.value && <FloorDialog onClose={floorDialog.onFalse} />}
      <CopyPeriodDialog open={copyDialog.value} onClose={copyDialog.onFalse} />
      <PublishDialog open={publishDialog.value} onClose={publishDialog.onFalse} draftCount={draftCount} />
    </DashboardContent>
  );
}
