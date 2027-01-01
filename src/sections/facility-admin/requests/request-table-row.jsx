import TableCell from '@mui/material/TableCell';

import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { REQUEST_TYPE_LABELS, REQUEST_STATUS_OPTIONS } from 'src/constants/workforce';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

export function RequestTableRow({ request, onOpen, isListItem }) {
  const { type, status, staffName, shift } = request;
  const statusLabel = <StatusLabel status={status} options={REQUEST_STATUS_OPTIONS} />;
  const actions = <GenericTableRowActions actions={[{ key: 'view', icon: 'solar:eye-bold', tooltip: 'Review request', onClick: onOpen }]} />;

  if (isListItem) {
    return (
      <ListItemRow
        onOpen={onOpen}
        title={staffName}
        label={statusLabel}
        description={`${REQUEST_TYPE_LABELS[type]}${shift ? `, ${formatShiftPlace(shift)}` : ''}`}
        meta={shift && formatShiftDate(shift)}
        actions={actions}
      />
    );
  }

  return (
    <ClickableTableRow onOpen={onOpen}>
      <TableCell sx={{ typography: 'subtitle2' }}>{staffName}</TableCell>
      <TableCell>{REQUEST_TYPE_LABELS[type]}</TableCell>
      <TableCell>{shift ? formatShiftDate(shift) : '—'}</TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{shift ? formatShiftPlace(shift) : '—'}</TableCell>
      <TableCell>{statusLabel}</TableCell>
      <TableCell>{actions}</TableCell>
    </ClickableTableRow>
  );
}
