import { downloadCsv } from 'src/utils/download-csv';

export const TIMESHEET_COLUMNS = [
  { id: 'staffName', label: 'Employee' },
  { id: 'shift', label: 'Shift' },
  { id: 'position', label: 'Position' },
  { id: 'scheduledHours', label: 'Scheduled' },
  { id: 'workedHours', label: 'Worked' },
  { id: 'exception', label: 'Exception' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 72 },
];

const CSV_HEADER = ['Employee', 'Date', 'Shift', 'Position', 'Scheduled hours', 'Worked hours', 'Exception', 'Note'];

const toCsvRow = ({ staffName, shift, scheduledHours, workedHours, exception, note }) => [
  staffName,
  shift.date,
  shift.name,
  `${shift.unitName}, ${shift.label}`,
  scheduledHours,
  workedHours,
  exception,
  note,
];

export const downloadTimesheets = (fileName, records) => downloadCsv(fileName, [CSV_HEADER, ...records.map(toCsvRow)]);
