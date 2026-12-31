import { useState } from 'react';

import LoadingButton from '@mui/lab/LoadingButton';

import { useDataTable } from 'src/hooks/use-data-table';

import { today } from 'src/utils/format-time';
import { handleApiError } from 'src/utils/errorHandler';

import { DashboardContent } from 'src/layouts/dashboard';
import { TIMESHEET_STATUS_OPTIONS } from 'src/constants/workforce';
import { useGetTimesheetsQuery, useLazyGetApprovedTimesheetsQuery } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { TimesheetDialog } from './timesheet-dialog';
import { TIMESHEET_COLUMNS, TIMESHEET_TABLE_SX, downloadTimesheets } from './timesheet-export';
import { TimesheetTableRow } from './timesheet-table-row';

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...TIMESHEET_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search employee or exception' }),
];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function TimesheetListView() {
  const [selected, setSelected] = useState(null);
  const [getApproved, { isFetching: isExporting }] = useLazyGetApprovedTimesheetsQuery();
  const controller = useDataTable({ queryHook: useGetTimesheetsQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });

  const handleExport = async () => {
    try {
      const records = await getApproved().unwrap();
      if (!records.length) {
        toast.info('Approve at least one timesheet first');
        return;
      }
      downloadTimesheets(`approved-hours-${today('YYYY-MM-DD')}.csv`, records);
    } catch (error) {
      handleApiError(error);
    }
  };

  const renderRow = (record, options) => <TimesheetTableRow key={record._id} record={record} onOpen={() => setSelected(record)} {...options} />;

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Timesheets"
        description="Check clock times and hours against the schedule and approve them."
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
        action={
          <LoadingButton
            variant="contained"
            color="primary"
            loading={isExporting}
            loadingPosition="start"
            startIcon={<Iconify icon="solar:download-minimalistic-bold" />}
            onClick={handleExport}
          >
            Export approved
          </LoadingButton>
        }
      />

      <DataTable
        controller={controller}
        columns={TIMESHEET_COLUMNS}
        filterFields={FILTER_FIELDS}
        minWidth={1080}
        tableSx={TIMESHEET_TABLE_SX}
        emptyTitle="No timesheets found"
        renderRow={(record) => renderRow(record)}
        renderListItem={(record) => renderRow(record, { isListItem: true })}
      />

      {selected && <TimesheetDialog record={selected} onClose={() => setSelected(null)} />}
    </DashboardContent>
  );
}
