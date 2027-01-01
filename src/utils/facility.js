import { SHIFTS, CARE_TYPES, UNIT_PREFIXES, UNIT_CARE_TYPES, DEFAULT_SHIFT_LENGTHS } from 'src/constants/facility';

export const getUnitCareTypes = (careType) => UNIT_CARE_TYPES.filter((type) => careType === CARE_TYPES.COMBINED || careType === type);

export const getSupportedFloors = ({ careType, floors = [] }) => {
  const supported = getUnitCareTypes(careType);
  return floors.filter((floor) => supported.includes(floor.careType));
};

export const getFloorPositions = ({ medTechs, cnas }) => medTechs + cnas;

export const getPositionsPerShift = (facility) => getSupportedFloors(facility).reduce((sum, floor) => sum + getFloorPositions(floor), facility.staffing.chargeNursesPerShift);

export const getFloorLabel = ({ careType, name }) => `${UNIT_PREFIXES[careType]} · ${name}`;

export const pluralize = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`;

export const describeFloorStaffing = ({ medTechs, cnas }) => [medTechs && pluralize(medTechs, 'Med Tech'), cnas && pluralize(cnas, 'CNA')].filter(Boolean).join(' · ');

export const formatHour = (hour) => {
  const normalized = hour % 24;
  return `${normalized % 12 || 12} ${normalized < 12 ? 'AM' : 'PM'}`;
};

export const getShiftWindows = ({ dayShiftStart, shiftLengths = DEFAULT_SHIFT_LENGTHS }) => {
  let start = dayShiftStart;

  return SHIFTS.map((name, index) => {
    const end = start + shiftLengths[index];
    const window = { name, hours: shiftLengths[index], label: `${formatHour(start)} – ${formatHour(end)}` };
    start = end;
    return window;
  });
};

export const normalizeFloorName = (name) => {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  return /^\d+$/.test(trimmed) ? `Floor ${trimmed}` : trimmed;
};

export const isSameFloorName = (a, b) => {
  const toKey = (name) => normalizeFloorName(name).toLowerCase().replace(/\s+/g, '');
  return toKey(a) === toKey(b);
};

/** Uses the address because mock pins are approximate. Switch to the coordinates once a maps provider places them. */
export const getDirectionsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
