import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { SHIFTS, DEFAULT_LATE_WINDOW } from 'src/constants/facility';
import { REQUEST_TYPES, REQUEST_STATUS, EMPLOYMENT_TYPES, CREDENTIAL_STATUS, CREDENTIAL_ALERT_DAYS } from 'src/constants/workforce';

import { MockApiError } from './mock-error';
import { closeAlerts } from './mock-alerts';
import { addDays, getToday, setAssignment } from './mock-schedule';

const { PENDING, APPROVED, CLOSED } = REQUEST_STATUS;

export const getLateWindow = ({ staffing }) => staffing.lateWindowMinutes ?? DEFAULT_LATE_WINDOW;

export const nextDays = (count) => Array.from({ length: count }, (_, index) => addDays(getToday(), index));

export const describeShift = ({ date, shift, unitName }) => `${dayjs(date).format('ddd D MMM')}, ${SHIFTS[shift].toLowerCase()} shift, ${unitName}`;

export const logActivity = ({ facility, user }, message) => {
  facility.activity.unshift({ _id: uuidv4(), message, actor: user.name, createdAt: dayjs().toISOString() });
};

export const findById = (items, id, label) => {
  const item = items.find(({ _id }) => _id === id);
  if (!item) throw new MockApiError(404, `${label} not found`);
  return item;
};

export const findEditableSlot = (schedule, id) => {
  const slot = schedule.getSlot(id);
  if (!slot) throw new MockApiError(404, 'Shift not found');
  if (slot.date < getToday()) throw new MockApiError(409, 'Past shifts can’t be changed');
  return slot;
};

/** Filling a position also ends the requests and alerts that were waiting on it. */
export const fillPosition = (facility, slot, { staffId, isDraft, isWaiting = false }) => {
  setAssignment(facility, slot, { staffId, isDraft, isWaiting });
  closeAlerts(facility, slot.id);
  facility.requests
    .filter((request) => request.slotId === slot.id && request.type === REQUEST_TYPES.PICKUP && request.status === PENDING)
    .forEach((request) => Object.assign(request, { status: CLOSED, note: 'The position was filled' }));
};

export const getIssue = (facility, schedule, { type, staffId, slotId, otherSlotId, partnerId }) => {
  const slot = schedule.getSlot(slotId);
  if (!slot) return 'This shift is no longer on the schedule';
  if (slot.date < getToday()) return 'This shift has already passed';

  const person = schedule.getStaff(staffId);

  if (type === REQUEST_TYPES.OVERTIME) return slot.staffId ? 'This position is already filled' : schedule.getBlockReason(person, slot);

  if (type === REQUEST_TYPES.PICKUP) {
    if (slot.staffId || schedule.getOvertime(slotId)) return 'This position is already filled or reserved';
    return schedule.getBlockReason(person, slot) || (schedule.exceedsLimit(staffId, slot) ? 'This would exceed the weekly hours limit' : '');
  }

  if (slot.staffId !== staffId) return 'The assignment has changed since this request';

  if (type === REQUEST_TYPES.PTO) {
    return person.employmentType === EMPLOYMENT_TYPES.PRN && !facility.staffing.prnEligibleForPto ? 'PRN staff are not eligible for time off' : '';
  }

  const other = schedule.getSlot(otherSlotId);
  if (other?.staffId !== partnerId) return 'The partner’s assignment has changed';
  const ignored = [slotId, otherSlotId];
  return schedule.getBlockReason(person, other, ignored) || schedule.getBlockReason(schedule.getStaff(partnerId), slot, ignored);
};

export const toRequest = (facility, schedule) => (request) => {
  const { type, status, staffId, slotId, otherSlotId, partnerId } = request;
  const slot = schedule.getSlot(slotId);
  const other = otherSlotId && schedule.getSlot(otherSlotId);
  const isUndecided = status === PENDING || (type === REQUEST_TYPES.OVERTIME && status === APPROVED);
  const addsHours = isUndecided && [REQUEST_TYPES.PICKUP, REQUEST_TYPES.OVERTIME].includes(type);
  const weekHours = slot && schedule.getWeekHours(staffId, slot.date);

  return {
    ...request,
    staffName: schedule.getStaff(staffId).name,
    partnerName: partnerId && schedule.getStaff(partnerId).name,
    shift: slot && schedule.toShift(slot),
    otherShift: other && schedule.toShift(other),
    weekHours,
    nextWeekHours: slot && addsHours ? weekHours + facility.staffing.shiftLengths[slot.shift] : null,
    issue: isUndecided ? getIssue(facility, schedule, request) : '',
  };
};

export const getCredentialStatus = ({ credentialExpiry }) => {
  if (credentialExpiry < getToday()) return CREDENTIAL_STATUS.EXPIRED;
  return credentialExpiry <= addDays(getToday(), CREDENTIAL_ALERT_DAYS) ? CREDENTIAL_STATUS.EXPIRING : CREDENTIAL_STATUS.VALID;
};

export const getCredentialsDue = ({ staff }) => staff.filter((person) => !person.isInvited && getCredentialStatus(person) !== CREDENTIAL_STATUS.VALID);

export const toStaff = (schedule) => (person) => ({
  ...person,
  status: getCredentialStatus(person),
  homeUnitName: schedule.units.find(({ id }) => id === person.homeUnitId)?.name,
  weekHours: schedule.getWeekHours(person._id, getToday()),
});

export const toTimesheet = (schedule) => (record) => ({
  ...record,
  staffName: schedule.getStaff(record.staffId).name,
  shift: schedule.toShift(schedule.getSlot(record.slotId)),
});
