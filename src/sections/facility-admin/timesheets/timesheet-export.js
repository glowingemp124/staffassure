import { downloadCsv } from 'src/utils/download-csv';

export const TIMESHEET_COLUMNS = [
  { id: 'staffName', label: 'Employee' },
  { id: 'shift', label: 'Shift' },
  { id: 'position', label: 'Position' },
  { id: 'clockIn', label: 'Clock in', minWidth: 108 },
  { id: 'clockOut', label: 'Clock out', minWidth: 108 },
  { id: 'hours', label: 'Hours' },
  { id: 'exception', label: 'Exception' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 72 },
];

/** Keeps every row on one line. */
export const TIMESHEET_TABLE_SX = { '& th, & td': { px: 1.5, whiteSpace: 'nowrap' }, '& th:first-of-type, & td:first-of-type': { pl: 2.5 } };

const CSV_HEADER = ['Employee', 'Date', 'Shift', 'Position', 'Clock in', 'Clock out', 'Break (minutes)', 'Scheduled hours', 'Worked hours', 'Exception', 'Note'];

const toCsvRow = ({ staffName, shift, clockIn, clockOut, breakMinutes, scheduledHours, workedHours, exception, note }) => [
  staffName,
  shift.date,
  shift.name,
  `${shift.unitName}, ${shift.label}`,
  clockIn,
  clockOut,
  breakMinutes,
  scheduledHours,
  workedHours,
  exception,
  note,
];

export const downloadTimesheets = (fileName, records) => downloadCsv(fileName, [CSV_HEADER, ...records.map(toCsvRow)]);
