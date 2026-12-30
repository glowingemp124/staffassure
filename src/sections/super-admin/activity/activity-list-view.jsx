import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { useDataTable } from 'src/hooks/use-data-table';

import { fDateTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetActivityQuery } from 'src/store/api/super-admin-api';

import { PageHeader } from 'src/components/page-header';
import { ListItemRow } from 'src/components/list-item-row';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

const COLUMNS = [
  { id: 'createdAt', label: 'Time', width: 200 },
  { id: 'facility', label: 'Facility' },
  { id: 'message', label: 'Activity' },
  { id: 'actor', label: 'By' },
];

const FILTER_FIELDS = [createFilterField.search({ placeholder: 'Search activity' })];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function ActivityListView() {
  const controller = useDataTable({ queryHook: useGetActivityQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Activity" description="Facility changes and invitations, newest first." onRefresh={controller.refetch} isRefreshing={controller.isFetching} />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        emptyTitle="No activity found"
        renderListItem={(entry) => <ListItemRow key={entry._id} title={entry.facilityName} description={entry.message} meta={`${entry.actor}, ${fDateTime(entry.createdAt)}`} />}
        renderRow={(entry) => (
          <TableRow key={entry._id} hover>
            <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(entry.createdAt)}</TableCell>
            <TableCell sx={{ typography: 'subtitle2' }}>{entry.facilityName}</TableCell>
            <TableCell>{entry.message}</TableCell>
            <TableCell>{entry.actor}</TableCell>
          </TableRow>
        )}
      />
    </DashboardContent>
  );
}
