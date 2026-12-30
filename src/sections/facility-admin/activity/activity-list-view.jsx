import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { useDataTable } from 'src/hooks/use-data-table';

import { fDateTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetFacilityActivityQuery } from 'src/store/api/facility-admin-api';

import { PageHeader } from 'src/components/page-header';
import { ListItemRow } from 'src/components/list-item-row';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

const COLUMNS = [
  { id: 'createdAt', label: 'Time', width: 200 },
  { id: 'message', label: 'Activity' },
  { id: 'actor', label: 'By', width: 200 },
];

const FILTER_FIELDS = [createFilterField.search({ placeholder: 'Search activity' })];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function ActivityListView() {
  const controller = useDataTable({ queryHook: useGetFacilityActivityQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Activity" description="Schedule, staff and request changes, newest first." onRefresh={controller.refetch} isRefreshing={controller.isFetching} />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        emptyTitle="No activity found"
        renderListItem={({ _id, actor, message, createdAt }) => <ListItemRow key={_id} title={actor} description={message} meta={fDateTime(createdAt)} />}
        renderRow={({ _id, actor, message, createdAt }) => (
          <TableRow key={_id} hover>
            <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(createdAt)}</TableCell>
            <TableCell>{message}</TableCell>
            <TableCell>{actor}</TableCell>
          </TableRow>
        )}
      />
    </DashboardContent>
  );
}
