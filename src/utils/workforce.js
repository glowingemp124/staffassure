import { SHIFTS } from 'src/constants/facility';
import { WEEKDAYS, STAFF_ROLES, WEEKDAY_OPTIONS, STAFF_ROLE_LABELS } from 'src/constants/workforce';

import { fDate } from './format-time';

export const formatShiftDate = ({ date, name }) => `${fDate(date, 'ddd, D MMM')}, ${name.toLowerCase()} shift`;

export const formatShiftPlace = ({ unitName, label }) => `${unitName}, ${label}`;

export const getQualification = ({ role, customQualification }) => (role === STAFF_ROLES.OTHER ? customQualification : STAFF_ROLE_LABELS[role]);

export const formatWorkingDays = (days) => (days.length === WEEKDAYS.length ? 'Every day' : days.map((day) => WEEKDAY_OPTIONS[day].label).join(', '));

export const formatPreferredShifts = (shifts) => shifts.map((shift) => SHIFTS[shift]).join(', ') || 'No preference';

/** Clock times are stored as 24-hour `HH:mm`. */
export const formatClockTime = (time) => (time ? fDate(`2000-01-01T${time}`, 'h:mm A') : '—');
