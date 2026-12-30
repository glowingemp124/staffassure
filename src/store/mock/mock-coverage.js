import dayjs from 'dayjs';

import { getFloorLabel, getSupportedFloors } from 'src/utils/facility';

import { SHIFTS } from 'src/constants/facility';
import { STAFF_ROLES, FACILITY_WIDE_UNIT } from 'src/constants/workforce';

const OPEN_RATE = 8;
const CALL_OUT_RATE = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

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

export const getUnits = (facility) => {
  const floors = getSupportedFloors(facility).map((floor) => ({
    id: floor.id,
    name: getFloorLabel(floor),
    roles: [...Array(floor.medTechs).fill(STAFF_ROLES.MED_TECH), ...Array(floor.cnas).fill(STAFF_ROLES.CNA)],
  }));
  const facilityWide = { id: FACILITY_WIDE_UNIT, name: 'Facility-wide', roles: Array(facility.staffing.chargeNursesPerShift).fill(STAFF_ROLES.CHARGE_NURSE) };

  let offset = 0;
  return [...floors, facilityWide]
    .filter(({ roles }) => roles.length)
    .map((unit) => {
      const saved = facility.layout?.[unit.id];
      const start = offset;
      offset += unit.roles.length;
      return {
        ...unit,
        offset: start,
        seedName: saved?.name ?? unit.name,
        positions: unit.roles.map((_, index) => saved?.positions[index] ?? { teamIndex: null, seed: index, startsOn: null }),
      };
    });
};

export const getAssignmentKey = (unitId, shift, position) => [unitId, shift, position].join('_');

/** Fixes which sample employees rotate through each position, so later floor changes never move them. */
export const createLayout = (facility) =>
  Object.fromEntries(
    getUnits(facility).map(({ id, name, roles, offset }) => [id, { name, positions: roles.map((_, index) => ({ teamIndex: offset + index, seed: index, startsOn: null })) }])
  );

export const isPositionActive = ({ positions }, position, date) => !positions[position].startsOn || date >= positions[position].startsOn;

const getRotationStaffId = ({ teams }, date, shift, teamIndex) => {
  const day = Math.round(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
  return teams[(day + shift * 2) % teams.length][teamIndex];
};

/** Saved changes win. Everything else follows the team rotation with a steady share of gaps. */
export const getAssignment = (facility, date, unit, shift, position) => {
  const saved = facility.assignments[date]?.[getAssignmentKey(unit.id, shift, position)];
  if (saved) return saved;

  const { teamIndex, seed } = unit.positions[position];
  if (!facility.teams.length || teamIndex === null) return { staffId: null, isDraft: false, callOut: null };

  const roll = hashPercent([facility.scheduleSeed, date, unit.seedName, SHIFTS[shift], seed].join('|'));
  const staffId = getRotationStaffId(facility, date, shift, teamIndex);

  return {
    staffId: roll < OPEN_RATE ? null : staffId,
    isDraft: false,
    callOut: roll < CALL_OUT_RATE ? { staffId, reason: 'Illness' } : null,
  };
};

const getShiftCoverage = (facility, date, unit, shift) => {
  const assignments = unit.roles.flatMap((_, position) => (isPositionActive(unit, position, date) ? getAssignment(facility, date, unit, shift, position) : []));
  const filled = assignments.filter(({ staffId, isDraft }) => staffId && !isDraft).length;

  return { total: assignments.length, filled, open: assignments.length - filled, callOuts: assignments.filter(({ callOut }) => callOut).length };
};

export const isWithinSchedule = ({ staffing, createdAt }, date) => {
  const day = dayjs(date);
  const isPublished = day.diff(dayjs().startOf('week'), 'day', true) < staffing.payPeriodDays * 2;
  return isPublished && !day.isBefore(dayjs(createdAt), 'day');
};

export const getFacilityCoverage = (facility, date) => {
  const isScheduled = isWithinSchedule(facility, date);
  const units = isScheduled
    ? getUnits(facility).map((unit) => ({ id: unit.id, name: unit.name, shifts: SHIFTS.map((_, shift) => getShiftCoverage(facility, date, unit, shift)) }))
    : [];

  return { isScheduled, units, coverage: sumCoverage(units.flatMap((unit) => unit.shifts)) };
};
