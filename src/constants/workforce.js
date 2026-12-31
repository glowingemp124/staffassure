export const STAFF_ROLES = { MED_TECH: 'med_tech', CNA: 'cna', CHARGE_NURSE: 'charge_nurse', OTHER: 'other' };

export const STAFF_ROLE_LABELS = {
  [STAFF_ROLES.MED_TECH]: 'Med Tech',
  [STAFF_ROLES.CNA]: 'CNA',
  [STAFF_ROLES.CHARGE_NURSE]: 'Charge nurse',
  [STAFF_ROLES.OTHER]: 'Other',
};

export const STAFF_ROLE_OPTIONS = Object.entries(STAFF_ROLE_LABELS).map(([value, label]) => ({ value, label }));

export const EMPLOYMENT_TYPES = { FULL_TIME: 'full_time', PART_TIME: 'part_time', PRN: 'prn' };

export const EMPLOYMENT_TYPE_LABELS = {
  [EMPLOYMENT_TYPES.FULL_TIME]: 'Full-time',
  [EMPLOYMENT_TYPES.PART_TIME]: 'Part-time',
  [EMPLOYMENT_TYPES.PRN]: 'PRN',
};

export const EMPLOYMENT_TYPE_OPTIONS = Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => ({ value, label }));

export const DEFAULT_CONTRACTED_HOURS = { [EMPLOYMENT_TYPES.FULL_TIME]: 40, [EMPLOYMENT_TYPES.PART_TIME]: 24, [EMPLOYMENT_TYPES.PRN]: 0 };

export const MAX_CONTRACTED_HOURS = 60;

/** In the order of `dayjs().day()`. */
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const WEEKDAY_OPTIONS = WEEKDAYS.map((day, value) => ({ value, label: day.slice(0, 3), ariaLabel: day }));

export const CREDENTIAL_STATUS = { VALID: 'valid', EXPIRING: 'expiring', EXPIRED: 'expired' };

export const CREDENTIAL_STATUS_OPTIONS = [
  { value: CREDENTIAL_STATUS.VALID, label: 'Valid', color: 'success' },
  { value: CREDENTIAL_STATUS.EXPIRING, label: 'Expiring soon', color: 'warning' },
  { value: CREDENTIAL_STATUS.EXPIRED, label: 'Expired', color: 'error' },
];

export const CREDENTIAL_ALERT_DAYS = 30;

export const FACILITY_WIDE_UNIT = 'facility-wide';

export const SLOT_STATUS = { PUBLISHED: 'published', WAITING: 'waiting', DRAFT: 'draft', OPEN: 'open', CALL_OUT: 'call_out', OVERTIME: 'overtime' };

export const SLOT_STATUS_OPTIONS = [
  { value: SLOT_STATUS.PUBLISHED, label: 'Published', color: 'default' },
  { value: SLOT_STATUS.WAITING, label: 'Waiting', color: 'primary' },
  { value: SLOT_STATUS.OPEN, label: 'Open', color: 'warning' },
  { value: SLOT_STATUS.CALL_OUT, label: 'Call-out', color: 'error' },
  { value: SLOT_STATUS.DRAFT, label: 'Draft', color: 'info' },
  { value: SLOT_STATUS.OVERTIME, label: 'Overtime', color: 'secondary' },
];

/** Shifts staff can see. Waiting ones haven't been accepted yet. */
export const PUBLISHED_STATUSES = [SLOT_STATUS.PUBLISHED, SLOT_STATUS.WAITING];

export const OTHER_CALL_OUT_REASON = 'Other';

export const CALL_OUT_REASONS = ['Illness', 'Family emergency', OTHER_CALL_OUT_REASON];

export const REQUEST_TYPES = { PICKUP: 'pickup', PTO: 'pto', SWAP: 'swap', OVERTIME: 'overtime' };

export const REQUEST_TYPE_LABELS = {
  [REQUEST_TYPES.PICKUP]: 'Shift pickup',
  [REQUEST_TYPES.PTO]: 'Time off',
  [REQUEST_TYPES.SWAP]: 'Shift swap',
  [REQUEST_TYPES.OVERTIME]: 'Overtime',
};

export const REQUEST_TYPE_OPTIONS = Object.entries(REQUEST_TYPE_LABELS).map(([value, label]) => ({ value, label }));

export const REQUEST_STATUS = { PENDING: 'pending', APPROVED: 'approved', DECLINED: 'declined', FINALIZED: 'finalized', CLOSED: 'closed' };

export const REQUEST_STATUS_OPTIONS = [
  { value: REQUEST_STATUS.PENDING, label: 'Pending', color: 'warning' },
  { value: REQUEST_STATUS.APPROVED, label: 'Approved', color: 'success' },
  { value: REQUEST_STATUS.DECLINED, label: 'Declined', color: 'error' },
  { value: REQUEST_STATUS.FINALIZED, label: 'Published', color: 'info' },
  { value: REQUEST_STATUS.CLOSED, label: 'Closed', color: 'default' },
];

export const TIMESHEET_STATUS = { PENDING: 'pending', APPROVED: 'approved' };

export const TIMESHEET_STATUS_OPTIONS = [
  { value: TIMESHEET_STATUS.PENDING, label: 'To review', color: 'warning' },
  { value: TIMESHEET_STATUS.APPROVED, label: 'Approved', color: 'success' },
];

export const ALERT_POOL = { BACKUP: 'backup', GENERAL: 'general' };

export const ALERT_POOL_LABELS = { [ALERT_POOL.BACKUP]: 'Backup pool', [ALERT_POOL.GENERAL]: 'All qualified staff' };

export const ALERT_STATUS = { NOTIFIED: 'notified', VOLUNTEERED: 'volunteered', PASSED: 'passed', NO_MATCH: 'no_match' };

export const ALERT_STATUS_OPTIONS = [
  { value: ALERT_STATUS.NOTIFIED, label: 'Waiting for reply', color: 'default' },
  { value: ALERT_STATUS.VOLUNTEERED, label: 'Volunteered', color: 'success' },
  { value: ALERT_STATUS.PASSED, label: 'Passed', color: 'default' },
  { value: ALERT_STATUS.NO_MATCH, label: 'No one available', color: 'error' },
];

export const COVERAGE_STATUS = { OPEN: 'open', CALL_OUT: 'call_out', OVERTIME: 'overtime', WAITING: 'waiting', COVERED: 'covered' };

export const COVERAGE_STATUS_OPTIONS = [
  { value: COVERAGE_STATUS.OPEN, label: 'Open', color: 'warning' },
  { value: COVERAGE_STATUS.CALL_OUT, label: 'Call-out', color: 'error' },
  { value: COVERAGE_STATUS.OVERTIME, label: 'Overtime', color: 'secondary' },
  { value: COVERAGE_STATUS.WAITING, label: 'Waiting', color: 'primary' },
  { value: COVERAGE_STATUS.COVERED, label: 'Covered', color: 'success' },
];

export const ACCESS_STATUS = { ACTIVE: 'active', INVITED: 'invited' };

export const ACCESS_STATUS_OPTIONS = [
  { value: ACCESS_STATUS.ACTIVE, label: 'Active', color: 'success' },
  { value: ACCESS_STATUS.INVITED, label: 'Invited', color: 'warning' },
];

export const AVAILABILITY = { FREE: 'free', OFF: 'off', BOOKED: 'booked', TIME_OFF: 'time_off', DAY_OFF: 'day_off' };

export const AVAILABILITY_OPTIONS = [
  { value: AVAILABILITY.FREE, label: 'Free', color: 'success' },
  { value: AVAILABILITY.OFF, label: 'Unavailable', color: 'warning' },
  { value: AVAILABILITY.BOOKED, label: 'Scheduled', color: 'primary' },
  { value: AVAILABILITY.TIME_OFF, label: 'Time off', color: 'info' },
  { value: AVAILABILITY.DAY_OFF, label: 'Not a working day', color: 'secondary' },
];

export const FLOOR_ROLE_FIELDS = { medTechs: STAFF_ROLES.MED_TECH, cnas: STAFF_ROLES.CNA };
