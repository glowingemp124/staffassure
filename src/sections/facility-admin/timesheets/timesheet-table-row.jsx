import TableCell from '@mui/material/TableCell';

import { fDate } from 'src/utils/format-time';
import { formatShiftDate, formatClockTime, formatShiftPlace } from 'src/utils/workforce';

import { TIMESHEET_STATUS_OPTIONS } from 'src/constants/workforce';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

export function TimesheetTableRow({ record, onOpen, isListItem }) {
  const { staffName, shift, clockIn, clockOut, scheduledHours, workedHours, exception, status } = record;
  const worked = workedHours === null ? '—' : `${workedHours}h`;
  const statusLabel = <StatusLabel status={status} options={TIMESHEET_STATUS_OPTIONS} />;
  const actions = <GenericTableRowActions actions={[{ key: 'view', icon: 'solar:eye-bold', tooltip: 'Review hours', onClick: onOpen }]} />;

  if (isListItem) {
    return (
      <ListItemRow
        onOpen={onOpen}
        title={staffName}
        label={statusLabel}
        description={formatShiftDate(shift)}
        meta={clockOut ? `${formatClockTime(clockIn)} to ${formatClockTime(clockOut)}, ${worked} of ${scheduledHours}h${exception && `, ${exception}`}` : `In at ${formatClockTime(clockIn)}, missing clock-out`}
        actions={actions}
      />
    );
  }

  return (
    <ClickableTableRow onOpen={onOpen}>
      <TableCell sx={{ typography: 'subtitle2' }}>{staffName}</TableCell>
      <TableCell>
        {fDate(shift.date, 'ddd, D MMM')}, {shift.name.toLowerCase()}
      </TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{formatShiftPlace(shift)}</TableCell>
      <TableCell>{formatClockTime(clockIn)}</TableCell>
      <TableCell>{formatClockTime(clockOut)}</TableCell>
      <TableCell>
        {worked} of {scheduledHours}h
      </TableCell>
      <TableCell>{exception || '—'}</TableCell>
      <TableCell>{statusLabel}</TableCell>
      <TableCell>{actions}</TableCell>
    </ClickableTableRow>
  );
}
