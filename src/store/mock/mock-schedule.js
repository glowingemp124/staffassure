import dayjs from 'dayjs';

import { getShiftWindows } from 'src/utils/facility';

import { SHIFTS } from 'src/constants/facility';
import { WEEKDAYS, SLOT_STATUS, REQUEST_TYPES, REQUEST_STATUS, STAFF_ROLE_LABELS } from 'src/constants/workforce';

import { getUnits, getAssignment, getAssignmentKey, isPositionActive, isWithinSchedule } from './mock-coverage';

const DATE_FORMAT = 'YYYY-MM-DD';

export const addDays = (date, days) => dayjs(date).add(days, 'day').format(DATE_FORMAT);

export const getToday = () => dayjs().format(DATE_FORMAT);

export const getWeekStart = (date) => addDays(date, -dayjs(date).day());

export const getWeekDays = (weekStart) => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

export const getAvailabilityKey = (date, shift) => `${date}_${shift}`;

/** Minutes after midnight. */
export const getShiftStart = ({ dayShiftStart, shiftLengths }, shift) => (dayShiftStart + shiftLengths.slice(0, shift).reduce((sum, hours) => sum + hours, 0)) * 60;

export const worksOn = ({ workingDays }, date) => workingDays.includes(dayjs(date).day());

export const parseSlotId = (id) => {
  const [date, , shift] = id.split('_');
  return { date, shift: Number(shift) };
};

const getPositionLabel = (roles, position) => {
  const role = roles[position];
  if (roles.filter((item) => item === role).length === 1) return STAFF_ROLE_LABELS[role];
  return `${STAFF_ROLE_LABELS[role]} ${roles.slice(0, position + 1).filter((item) => item === role).length}`;
};

const isActiveOvertime = ({ type, status }) => type === REQUEST_TYPES.OVERTIME && [REQUEST_STATUS.PENDING, REQUEST_STATUS.APPROVED].includes(status);

/** Reads one facility's schedule. Create a new reader after every change, because weeks are cached. */
export const createSchedule = (facility) => {
  const units = getUnits(facility);
  const weeks = new Map();
  const windows = getShiftWindows(facility.staffing);
  const { shiftLengths, ptoCountsTowardLimit, overtimeThreshold } = facility.staffing;
  const staffById = new Map(facility.staff.map((person) => [person._id, person]));
  const timeOff = facility.requests
    .filter(({ type, status }) => type === REQUEST_TYPES.PTO && status === REQUEST_STATUS.APPROVED)
    .map(({ staffId, slotId }) => ({ staffId, ...parseSlotId(slotId) }));

  const toSlot = (date, unit, shift, position) => ({
    id: `${date}_${getAssignmentKey(unit.id, shift, position)}`,
    date,
    unitId: unit.id,
    unitName: unit.name,
    shift,
    position,
    role: unit.roles[position],
    label: getPositionLabel(unit.roles, position),
    ...getAssignment(facility, date, unit, shift, position),
  });

  const getDay = (date) =>
    isWithinSchedule(facility, date) ? SHIFTS.flatMap((_, shift) => units.flatMap((unit) => unit.roles.flatMap((__, position) => (isPositionActive(unit, position, date) ? toSlot(date, unit, shift, position) : [])))) : [];

  const getWeek = (date) => {
    const start = getWeekStart(date);
    if (!weeks.has(start)) weeks.set(start, getWeekDays(start).flatMap(getDay));
    return weeks.get(start);
  };

  const getSlot = (id) => getWeek(parseSlotId(id).date).find((slot) => slot.id === id);

  const getStaff = (id) => staffById.get(id);

  const getWeekHours = (staffId, date) => {
    const scheduled = getWeek(date).filter((slot) => slot.staffId === staffId);
    const paidLeave = ptoCountsTowardLimit ? timeOff.filter((item) => item.staffId === staffId && getWeekStart(item.date) === getWeekStart(date)) : [];
    return [...scheduled, ...paidLeave].reduce((sum, { shift }) => sum + shiftLengths[shift], 0);
  };

  const exceedsLimit = (staffId, slot) => getWeekHours(staffId, slot.date) + shiftLengths[slot.shift] > overtimeThreshold;

  const getBlockReason = (person, slot, ignoredIds = []) => {
    if (person.isInvited) return 'Invitation not accepted';
    if (slot.declinedIds?.includes(person._id)) return 'Declined this shift';
    if (!worksOn(person, slot.date)) return `Not available on ${WEEKDAYS[dayjs(slot.date).day()]}s`;
    if (person.unavailable?.includes(getAvailabilityKey(slot.date, slot.shift))) return 'Marked unavailable';
    if (person.role !== slot.role) return 'Different qualification';
    if (!person.canFloat && person.homeUnitId !== slot.unitId) return 'Does not float to this unit';
    if (person.credentialExpiry < slot.date) return 'Credential expired';

    const sameDay = getWeek(slot.date).filter(({ date }) => date === slot.date);
    if (sameDay.some(({ id, staffId }) => staffId === person._id && !ignoredIds.includes(id))) return 'Already scheduled that day';
    if (sameDay.some(({ callOut }) => callOut?.staffId === person._id)) return 'Called out that day';
    if (timeOff.some(({ staffId, date }) => staffId === person._id && date === slot.date)) return 'Approved time off';
    return '';
  };

  const getOvertime = (slotId) => facility.requests.find((request) => request.slotId === slotId && isActiveOvertime(request));

  const isWaiting = (slot) => !!slot.staffId && !!slot.isWaiting && slot.date >= getToday();

  const getPublishedStatus = (slot) => (isWaiting(slot) ? SLOT_STATUS.WAITING : SLOT_STATUS.PUBLISHED);

  const getStatus = (slot) => {
    if (slot.staffId) return slot.isDraft ? SLOT_STATUS.DRAFT : getPublishedStatus(slot);
    if (getOvertime(slot.id)) return SLOT_STATUS.OVERTIME;
    return slot.callOut ? SLOT_STATUS.CALL_OUT : SLOT_STATUS.OPEN;
  };

  const toShift = ({ date, shift, unitName, label }) => ({ date, unitName, label, name: windows[shift].name, time: windows[shift].label, hours: windows[shift].hours });

  const toPerson = (staffId, date) => {
    const { _id, name, employmentType } = getStaff(staffId);
    return { _id, name, employmentType, weekHours: getWeekHours(staffId, date) };
  };

  const toClientSlot = (slot) => {
    const overtime = getOvertime(slot.id);
    return {
      id: slot.id,
      unitId: slot.unitId,
      shiftIndex: slot.shift,
      position: slot.position,
      shift: toShift(slot),
      status: getStatus(slot),
      isPast: slot.date < getToday(),
      isWaiting: isWaiting(slot),
      staff: slot.staffId && toPerson(slot.staffId, slot.date),
      callOut: slot.callOut && { name: getStaff(slot.callOut.staffId).name, reason: slot.callOut.reason },
      overtime: overtime && { name: getStaff(overtime.staffId).name, status: overtime.status },
    };
  };

  return { units, windows, timeOff, getDay, getWeek, getSlot, getStaff, getWeekHours, getBlockReason, getOvertime, isWaiting, exceedsLimit, toShift, toClientSlot };
};

/** `isWaiting` means the employee still has to accept the shift. It ends with every other change. */
export const setAssignment = (facility, slot, change) => {
  const { staffId, isDraft, callOut, isWaiting, declinedIds = [] } = { ...slot, isWaiting: false, ...change };
  facility.assignments[slot.date] = {
    ...facility.assignments[slot.date],
    [getAssignmentKey(slot.unitId, slot.shift, slot.position)]: { staffId, isDraft, callOut, isWaiting, declinedIds },
  };
};

export const getDrafts = (facility) => Object.values(facility.assignments).flatMap((day) => Object.values(day).filter(({ staffId, isDraft }) => staffId && isDraft));
