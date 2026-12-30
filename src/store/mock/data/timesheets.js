import { TIMESHEET_STATUS } from 'src/constants/workforce';

const { APPROVED } = TIMESHEET_STATUS;

/** `minutes` is the difference from the scheduled shift. Null means there was no clock-out. */
export const MOCK_TIME_RECORDS = [
  { minutes: 0, exception: '' },
  { minutes: -18, exception: '18 min late' },
  { minutes: null, exception: 'Missing clock-out' },
  { minutes: 30, exception: '30 min extra' },
  { minutes: 0, exception: '' },
  { minutes: 0, exception: '', status: APPROVED, note: 'Matches the schedule' },
  { minutes: -10, exception: '10 min early out', status: APPROVED, note: 'Agreed with the supervisor' },
  { minutes: 0, exception: '', status: APPROVED, note: 'Matches the schedule' },
  { daysAgo: 7, minutes: 0, exception: '', status: APPROVED, note: 'Matches the schedule' },
  { daysAgo: 7, minutes: 45, exception: '45 min extra', status: APPROVED, note: 'Stayed for the handover' },
  { daysAgo: 8, minutes: 0, exception: '', status: APPROVED, note: 'Matches the schedule' },
  { daysAgo: 8, minutes: -25, exception: '25 min late' },
];
