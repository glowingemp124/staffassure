import { formatShiftPlace } from 'src/utils/workforce';

import { SLOT_STATUS, REQUEST_STATUS, SLOT_STATUS_OPTIONS } from 'src/constants/workforce';

import { Label } from 'src/components/label';
import { StatusLabel } from 'src/components/status-label';

const renderStatus = ({ status }) => <StatusLabel status={status} options={SLOT_STATUS_OPTIONS} />;

const getGapReason = ({ status, staff, callOut, overtime }) => {
  switch (status) {
    case SLOT_STATUS.CALL_OUT:
      return `${callOut.name} called out: ${callOut.reason}`;
    case SLOT_STATUS.DRAFT:
      return `${staff.name} is assigned but not published`;
    case SLOT_STATUS.OVERTIME:
      return `${overtime.name}, overtime ${overtime.status === REQUEST_STATUS.APPROVED ? 'approved but not published' : 'waiting for a decision'}`;
    default:
      return 'Nobody assigned';
  }
};

const renderCover = ({ staff, status }) => {
  if (!staff) return <Label color="error">Not covered</Label>;
  return status === SLOT_STATUS.DRAFT ? `${staff.name} (draft)` : staff.name;
};

const SHIFT_COLUMNS = [
  { id: 'position', label: 'Position', render: ({ shift }) => formatShiftPlace(shift) },
  { id: 'shift', label: 'Shift', render: ({ shift }) => shift.name },
  { id: 'time', label: 'Time', render: ({ shift }) => shift.time },
];

export const UNFILLED_LIST = {
  columns: [...SHIFT_COLUMNS, { id: 'reason', label: 'Why it is unfilled', render: getGapReason }, { id: 'status', label: 'Status', render: renderStatus }],
  getListItem: (slot) => ({ title: formatShiftPlace(slot.shift), label: renderStatus(slot), description: getGapReason(slot), meta: `${slot.shift.name} shift, ${slot.shift.time}` }),
  emptyTitle: 'Every position is filled',
};

export const CALL_OUTS_LIST = {
  columns: [
    { id: 'employee', label: 'Called out', render: ({ callOut }) => callOut.name },
    { id: 'reason', label: 'Reason', render: ({ callOut }) => callOut.reason },
    ...SHIFT_COLUMNS,
    { id: 'cover', label: 'Covered by', render: renderCover },
  ],
  getListItem: (slot) => ({
    title: slot.callOut.name,
    label: slot.staff ? <Label color="success">Covered</Label> : renderCover(slot),
    description: `${slot.callOut.reason}, ${formatShiftPlace(slot.shift)}`,
    meta: `${slot.shift.name} shift, ${slot.shift.time}${slot.staff ? `, covered by ${renderCover(slot)}` : ''}`,
  }),
  emptyTitle: 'No call-outs on this date',
};
