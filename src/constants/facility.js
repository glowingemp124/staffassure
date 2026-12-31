export const CARE_TYPES = {
  COMBINED: 'assisted_living_memory_care',
  ASSISTED_LIVING: 'assisted_living',
  MEMORY_CARE: 'memory_care',
};

export const CARE_TYPE_LABELS = {
  [CARE_TYPES.COMBINED]: 'Assisted Living + Memory Care',
  [CARE_TYPES.ASSISTED_LIVING]: 'Assisted Living',
  [CARE_TYPES.MEMORY_CARE]: 'Memory Care',
};

export const CARE_TYPE_OPTIONS = Object.entries(CARE_TYPE_LABELS).map(([value, label]) => ({ value, label }));

export const UNIT_CARE_TYPES = [CARE_TYPES.ASSISTED_LIVING, CARE_TYPES.MEMORY_CARE];

export const UNIT_PREFIXES = {
  [CARE_TYPES.ASSISTED_LIVING]: 'AL',
  [CARE_TYPES.MEMORY_CARE]: 'MC',
};

export const FACILITY_STATUS = {
  ACTIVE: 'active',
  AWAITING_ADMIN: 'awaiting_admin',
  INACTIVE: 'inactive',
};

export const FACILITY_STATUS_OPTIONS = [
  { value: FACILITY_STATUS.ACTIVE, label: 'Active', color: 'success' },
  { value: FACILITY_STATUS.AWAITING_ADMIN, label: 'Awaiting admin', color: 'warning' },
  { value: FACILITY_STATUS.INACTIVE, label: 'Inactive', color: 'default' },
];

export const INVITATION_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  PAUSED: 'paused',
};

export const INVITATION_STATUS_OPTIONS = [
  { value: INVITATION_STATUS.PENDING, label: 'Pending', color: 'warning' },
  { value: INVITATION_STATUS.ACCEPTED, label: 'Accepted', color: 'success' },
  { value: INVITATION_STATUS.PAUSED, label: 'Paused', color: 'default' },
];

export const SHIFTS = ['Day', 'Evening', 'Overnight'];

export const HOURS_PER_DAY = 24;

export const DEFAULT_SHIFT_LENGTHS = [8, 8, 8];

/** Minutes after a shift starts before a clock-in counts as late. */
export const DEFAULT_LATE_WINDOW = 10;

export const MAX_LATE_WINDOW = 120;

export const PAY_PERIOD_OPTIONS = [7, 14];

export const CHARGE_NURSE_OPTIONS = [0, 1, 2, 3];

export const OVERTIME_THRESHOLD = { MIN: 8, MAX: 80 };

export const MAX_POSITIONS_PER_ROLE = 99;
