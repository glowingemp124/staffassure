import dayjs from 'dayjs';

import { getFloorLabel, getFloorPositions, getSupportedFloors } from 'src/utils/facility';

import { SHIFTS } from 'src/constants/facility';

const OPEN_RATE = 8;
const CALL_OUT_RATE = 3;

const hashPercent = (text) => {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  return ((hash ^ (hash >>> 13)) >>> 0) % 100;
};

export const sumCoverage = (items) =>
  items.reduce(
    (sum, item) => ({
      total: sum.total + item.total,
      filled: sum.filled + item.filled,
      open: sum.open + item.open,
      callOuts: sum.callOuts + item.callOuts,
    }),
    { total: 0, filled: 0, open: 0, callOuts: 0 }
  );

const getShiftCoverage = (facility, date, unit, shift) => {
  const rolls = Array.from({ length: unit.positions }, (_, position) => hashPercent([facility.name, date, unit.name, shift, position].join('|')));
  const hasStaff = facility.workload.activeEmployees > 0;
  const open = hasStaff ? rolls.filter((roll) => roll < OPEN_RATE).length : unit.positions;

  return {
    total: unit.positions,
    filled: unit.positions - open,
    open,
    callOuts: hasStaff ? rolls.filter((roll) => roll < CALL_OUT_RATE).length : 0,
  };
};

const isWithinSchedule = ({ staffing, createdAt }, date) => {
  const day = dayjs(date);
  const isPublished = day.diff(dayjs().startOf('week'), 'day', true) < staffing.payPeriodDays * 2;
  return isPublished && !day.isBefore(dayjs(createdAt), 'day');
};

export const getFacilityCoverage = (facility, date) => {
  const isScheduled = isWithinSchedule(facility, date);

  const units = [
    ...getSupportedFloors(facility).map((floor) => ({ id: floor.id, name: getFloorLabel(floor), positions: getFloorPositions(floor) })),
    { id: 'facility-wide', name: 'Facility-wide', positions: facility.staffing.chargeNursesPerShift },
  ]
    .filter((unit) => unit.positions > 0)
    .map((unit) => ({ id: unit.id, name: unit.name, shifts: SHIFTS.map((shift) => getShiftCoverage(facility, date, unit, shift)) }));

  return {
    isScheduled,
    units: isScheduled ? units : [],
    coverage: sumCoverage(isScheduled ? units.flatMap((unit) => unit.shifts) : []),
  };
};
