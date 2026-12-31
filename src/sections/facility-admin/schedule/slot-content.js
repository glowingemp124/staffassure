import { EMPLOYMENT_TYPE_LABELS, SLOT_STATUS, REQUEST_STATUS } from 'src/constants/workforce';

const getOpenDetail = (isPast, canAssign) => {
  if (isPast) return 'No cover';
  return canAssign ? 'Assign' : 'Needs cover';
};

export const getSlotContent = ({ status, staff, callOut, overtime, isPast, canAssign }) => {
  switch (status) {
    case SLOT_STATUS.OVERTIME:
      return { title: overtime.name, detail: overtime.status === REQUEST_STATUS.APPROVED ? 'Overtime approved' : 'Overtime pending' };
    case SLOT_STATUS.CALL_OUT:
      return { title: 'Call-out', detail: callOut.name };
    case SLOT_STATUS.OPEN:
      return { title: isPast ? 'Unfilled' : 'Open', detail: getOpenDetail(isPast, canAssign) };
    case SLOT_STATUS.WAITING:
      return { title: staff.name, detail: 'Not accepted yet' };
    default:
      return { title: staff.name, detail: status === SLOT_STATUS.DRAFT ? 'Draft' : `${EMPLOYMENT_TYPE_LABELS[staff.employmentType]}, ${staff.weekHours}h` };
  }
};

export const SLOT_COLORS = {
  [SLOT_STATUS.WAITING]: 'primary',
  [SLOT_STATUS.OPEN]: 'warning',
  [SLOT_STATUS.CALL_OUT]: 'error',
  [SLOT_STATUS.DRAFT]: 'info',
  [SLOT_STATUS.OVERTIME]: 'secondary',
};
