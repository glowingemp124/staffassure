import { FLOOR_ROLE_FIELDS, STAFF_ROLE_LABELS } from 'src/constants/workforce';

import { pluralize } from 'src/utils/facility';

import { MockApiError } from './mock-error';
import { getUnits } from './mock-coverage';
import { getToday } from './mock-schedule';

const SLOT_FIELDS = ['slotId', 'otherSlotId'];

const getRecords = (facility) => [...facility.requests, ...facility.timesheets, ...facility.alerts];

const parseSlotId = (id) => {
  const [date, unitId, shift, position] = id.split('_');
  return { date, unitId, shift, position: Number(position) };
};

const getUsedPositions = (facility, unitId) => {
  const slotIds = getRecords(facility).flatMap((record) => SLOT_FIELDS.map((field) => record[field]).filter(Boolean));
  const assigned = Object.values(facility.assignments).flatMap((day) =>
    Object.entries(day)
      .filter(([key, { staffId, callOut }]) => key.startsWith(`${unitId}_`) && (staffId || callOut))
      .map(([key]) => Number(key.split('_')[2]))
  );
  const linked = slotIds.map(parseSlotId).filter((slot) => slot.unitId === unitId);
  return new Set([...assigned, ...linked.map(({ position }) => position)]);
};

const getUnit = (facility, floorId) => getUnits(facility).find(({ id }) => id === floorId);

const isPositionUsed = (unit, usedPositions, index) => unit.positions[index].teamIndex !== null || usedPositions.has(index);

export const isFloorInUse = (facility, floorId) => {
  const unit = getUnit(facility, floorId);
  const usedPositions = getUsedPositions(facility, floorId);
  return unit.positions.some((_, index) => isPositionUsed(unit, usedPositions, index));
};

const createPositions = (count) => Array.from({ length: count }, () => ({ teamIndex: null, seed: null, startsOn: getToday() }));

export const addFloor = (facility, floor) => {
  facility.floors = [...facility.floors, floor];
  facility.layout[floor.id] = { name: floor.name, positions: createPositions(floor.medTechs + floor.cnas) };
};

/** Keeps every position that has staff or records, and moves those records when positions shift. */
export const updateFloor = (facility, floorId, changes) => {
  const unit = getUnit(facility, floorId);
  const usedPositions = getUsedPositions(facility, floorId);
  const newIndexes = new Map();
  const positions = [];

  Object.entries(FLOOR_ROLE_FIELDS).forEach(([field, role]) => {
    const count = changes[field];
    const current = unit.positions.map((_, index) => index).filter((index) => unit.roles[index] === role);
    const used = current.filter((index) => isPositionUsed(unit, usedPositions, index));
    if (used.length > count) throw new MockApiError(409, `Keep at least ${pluralize(used.length, STAFF_ROLE_LABELS[role])}. They have assignments on this floor.`);

    const spare = current.filter((index) => !used.includes(index)).slice(0, count - used.length);
    const kept = current.filter((index) => used.includes(index) || spare.includes(index));
    kept.forEach((index) => {
      newIndexes.set(index, positions.length);
      const { teamIndex, seed, startsOn } = unit.positions[index];
      positions.push({ teamIndex, seed, startsOn });
    });
    positions.push(...createPositions(count - kept.length));
  });

  Object.entries(facility.assignments).forEach(([date, day]) => {
    facility.assignments[date] = Object.fromEntries(
      Object.entries(day).flatMap(([key, assignment]) => {
        const [unitId, shift, position] = key.split('_');
        if (unitId !== floorId) return [[key, assignment]];
        return newIndexes.has(Number(position)) ? [[[unitId, shift, newIndexes.get(Number(position))].join('_'), assignment]] : [];
      })
    );
  });

  getRecords(facility).forEach((record) =>
    SLOT_FIELDS.filter((field) => record[field]).forEach((field) => {
      const { date, unitId, shift, position } = parseSlotId(record[field]);
      if (unitId === floorId) record[field] = [date, unitId, shift, newIndexes.get(position)].join('_');
    })
  );

  facility.floors = facility.floors.map((floor) => (floor.id === floorId ? { ...floor, ...changes } : floor));
  facility.layout[floorId] = { name: unit.seedName, positions };
};

export const removeFloor = (facility, floorId) => {
  facility.floors = facility.floors.filter(({ id }) => id !== floorId);
  delete facility.layout[floorId];
};
