import dayjs from 'dayjs';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';

import { useResponsive } from 'src/hooks/use-responsive';

import { fDate } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAttendanceQuery } from 'src/store/api/facility-admin-api';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { TableHeadCustom } from 'src/components/table';
import { StatCardGrid } from 'src/components/stat-card';
import { PageHeader } from 'src/components/page-header';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';

import { TimesheetDialog, TIMESHEET_COLUMNS, TimesheetTableRow, TIMESHEET_TABLE_SX, downloadTimesheets } from '../timesheets';

const ALL_WEEKS = 'all';

const formatWeek = (week) => `${fDate(week, 'D MMM')} – ${dayjs(week).add(6, 'day').format('D MMM')}`;

export function AttendanceView() {
  const isPhone = useResponsive('down', 'sm');
  const [week, setWeek] = useState(ALL_WEEKS);
  const [selected, setSelected] = useState(null);
  const { data, error, isLoading, isFetching, refetch } = useGetAttendanceQuery({ week: week === ALL_WEEKS ? '' : week });

  const { totals, records = [], weeks = [] } = data ?? {};
  const stats = [
    { title: 'Scheduled hours', value: `${totals?.scheduled}h`, icon: 'solar:calendar-bold', color: 'primary' },
    { title: 'Recorded hours', value: `${totals?.recorded}h`, icon: 'solar:clock-circle-bold', color: 'info' },
    { title: 'Approved hours', value: `${totals?.approved}h`, icon: 'solar:check-circle-bold', color: 'success' },
    { title: 'Exceptions', value: totals?.exceptions, icon: 'solar:danger-triangle-bold', color: 'warning' },
  ];

  const renderRow = (record) => <TimesheetTableRow key={record._id} record={record} isListItem={isPhone} onOpen={() => setSelected(record)} />;

  const renderRecords = () => {
    if (isLoading) return <Skeleton variant="rounded" height={320} />;
    if (!records.length) return <EmptyContent filled title="No hours recorded" sx={{ py: 10 }} />;
    return (
      <Card>
        {isPhone ? (
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {records.map(renderRow)}
          </Box>
        ) : (
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1080, ...TIMESHEET_TABLE_SX }}>
              <TableHeadCustom headLabel={TIMESHEET_COLUMNS} />
              <TableBody>{records.map(renderRow)}</TableBody>
            </Table>
          </Scrollbar>
        )}
      </Card>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Attendance"
        description="Compare scheduled, recorded and approved hours."
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          <>
            <TextField select size="small" label="Week" value={week} onChange={(event) => setWeek(event.target.value)} sx={{ minWidth: 170 }}>
              <MenuItem value={ALL_WEEKS}>All weeks</MenuItem>
              {weeks.map((item) => (
                <MenuItem key={item} value={item}>
                  {formatWeek(item)}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              color="primary"
              disabled={!records.length}
              startIcon={<Iconify icon="solar:download-minimalistic-bold" />}
              onClick={() => downloadTimesheets(`attendance-${week}.csv`, records)}
            >
              Export
            </Button>
          </>
        }
      />
      {error ? (
        <ErrorContent error={error} onRetry={refetch} />
      ) : (
        <>
          <StatCardGrid stats={stats} isLoading={isLoading} />
          {renderRecords()}
        </>
      )}
      {selected && <TimesheetDialog record={selected} onClose={() => setSelected(null)} />}
    </DashboardContent>
  );
}
