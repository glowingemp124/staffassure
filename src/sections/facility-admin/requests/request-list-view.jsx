import { useState } from 'react';

import { useDataTable } from 'src/hooks/use-data-table';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetRequestsQuery } from 'src/store/api/facility-admin-api';
import { REQUEST_TYPES, REQUEST_TYPE_OPTIONS, REQUEST_STATUS_OPTIONS } from 'src/constants/workforce';

import { PageHeader } from 'src/components/page-header';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { useFacilityAccess } from 'src/auth/hooks';

import { RequestDialog } from './request-dialog';
import { RequestTableRow } from './request-table-row';

const COLUMNS = [
  { id: 'staffName', label: 'Employee' },
  { id: 'type', label: 'Request' },
  { id: 'shift', label: 'Shift' },
  { id: 'position', label: 'Position' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 72 },
];

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...REQUEST_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search employee' }),
  createFilterField.select({ key: 'type', label: 'Request type', options: [{ value: 'all', label: 'All types' }, ...REQUEST_TYPE_OPTIONS.filter(({ value }) => value !== REQUEST_TYPES.OVERTIME)] }),
];

const OVERTIME_FILTER_FIELDS = FILTER_FIELDS.slice(0, 2);

const useGetOvertimeQuery = (filters, options) => useGetRequestsQuery({ ...filters, type: REQUEST_TYPES.OVERTIME }, options);

export function RequestListView({ isOvertime = false }) {
  const { canDecideOvertime } = useFacilityAccess();
  const [selected, setSelected] = useState(null);
  const filterFields = isOvertime ? OVERTIME_FILTER_FIELDS : FILTER_FIELDS;
  const controller = useDataTable({ queryHook: isOvertime ? useGetOvertimeQuery : useGetRequestsQuery, defaultFilters: getDefaultFilters(filterFields), filterFields, defaultDense: true });

  const renderRow = (request, options) => <RequestTableRow key={request._id} request={request} onOpen={() => setSelected(request)} {...options} />;

  const getDescription = () => {
    if (!isOvertime) return 'Review shift pickups, time off and swaps.';
    return canDecideOvertime ? 'Approve or decline shifts that go over the weekly hours limit.' : 'Follow director decisions and publish approved overtime.';
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title={isOvertime ? 'Overtime' : 'Requests'} description={getDescription()} onRefresh={controller.refetch} isRefreshing={controller.isFetching} />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={filterFields}
        minWidth={960}
        emptyTitle={isOvertime ? 'No overtime found' : 'No requests found'}
        renderRow={(request) => renderRow(request)}
        renderListItem={(request) => renderRow(request, { isListItem: true })}
      />

      {selected && <RequestDialog request={selected} onClose={() => setSelected(null)} />}
    </DashboardContent>
  );
}
