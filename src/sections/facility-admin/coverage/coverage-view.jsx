import { useMemo, useState } from 'react';

import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { useBoolean } from 'src/hooks/use-boolean';
import { useDataTable } from 'src/hooks/use-data-table';

import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { SHIFTS } from 'src/constants/facility';
import { DashboardContent } from 'src/layouts/dashboard';
import { COVERAGE_STATUS_OPTIONS } from 'src/constants/workforce';
import { useGetUnitsQuery, useGetCoverageQuery } from 'src/store/api/facility-admin-api';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { DataTable } from 'src/components/generic-table/data-table';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { PositionDialog } from '../schedule';
import { CallOutDialog } from './call-out-dialog';

const COLUMNS = [
  { id: 'shift', label: 'Shift' },
  { id: 'position', label: 'Position' },
  { id: 'time', label: 'Time' },
  { id: 'calledOut', label: 'Called out' },
  { id: 'cover', label: 'Covered by' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 72 },
];

const createFilterFields = (units) => [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...COVERAGE_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search position or employee' }),
  createFilterField.select({ key: 'unitId', label: 'Unit', options: [{ value: 'all', label: 'All units' }, ...units.map(({ id, name }) => ({ value: id, label: name }))] }),
  createFilterField.select({ key: 'shift', label: 'Shift', options: [{ value: 'all', label: 'All shifts' }, ...SHIFTS.map((name) => ({ value: name, label: name }))] }),
];

const DEFAULT_FILTERS = getDefaultFilters(createFilterFields([]));

export function CoverageView() {
  const callOutDialog = useBoolean();
  const [selectedSlot, setSelectedSlot] = useState(null);
  const { data: units } = useGetUnitsQuery();
  const filterFields = useMemo(() => createFilterFields(units ?? []), [units]);
  const controller = useDataTable({ queryHook: useGetCoverageQuery, defaultFilters: DEFAULT_FILTERS, filterFields, defaultDense: true });

  const renderActions = (slot) => <GenericTableRowActions actions={[{ key: 'open', icon: 'solar:user-plus-bold', tooltip: 'View or fill', onClick: () => setSelectedSlot(slot) }]} />;

  const renderRow = ({ _id, slot, status, calledOut }) => (
    <TableRow key={_id} hover>
      <TableCell sx={{ typography: 'subtitle2' }}>{formatShiftDate(slot.shift)}</TableCell>
      <TableCell>{formatShiftPlace(slot.shift)}</TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{slot.shift.time}</TableCell>
      <TableCell>{calledOut || '—'}</TableCell>
      <TableCell>{slot.staff?.name ?? '—'}</TableCell>
      <TableCell>
        <StatusLabel status={status} options={COVERAGE_STATUS_OPTIONS} />
      </TableCell>
      <TableCell>{renderActions(slot)}</TableCell>
    </TableRow>
  );

  const renderListItem = ({ _id, slot, status, calledOut }) => (
    <ListItemRow
      key={_id}
      title={formatShiftDate(slot.shift)}
      label={<StatusLabel status={status} options={COVERAGE_STATUS_OPTIONS} />}
      description={formatShiftPlace(slot.shift)}
      meta={calledOut ? `${calledOut} called out` : slot.shift.time}
      actions={renderActions(slot)}
    />
  );

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Coverage"
        description="Open positions and call-outs across this pay period and the next."
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
        action={
          <Button variant="contained" color="primary" startIcon={<Iconify icon="solar:phone-calling-bold" />} onClick={callOutDialog.onTrue}>
            Record call-out
          </Button>
        }
      />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={filterFields}
        minWidth={1040}
        emptyTitle="Every position is covered"
        renderRow={renderRow}
        renderListItem={renderListItem}
      />

      {selectedSlot && <PositionDialog slot={selectedSlot} onClose={() => setSelectedSlot(null)} />}
      {callOutDialog.value && <CallOutDialog onClose={callOutDialog.onFalse} />}
    </DashboardContent>
  );
}
