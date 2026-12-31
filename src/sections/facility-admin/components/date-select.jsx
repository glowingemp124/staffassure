import dayjs from 'dayjs';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';

/** Compact date field for page headers. Takes and returns `YYYY-MM-DD`. */
export function DateSelect({ value, onChange }) {
  return (
    <DatePicker
      value={dayjs(value)}
      format="ddd, DD MMM"
      onAccept={(date) => date?.isValid() && onChange(date.format('YYYY-MM-DD'))}
      slotProps={{ textField: { size: 'small', inputProps: { 'aria-label': 'Date' }, sx: { width: { sm: 176 }, borderRadius: 1, bgcolor: 'background.paper' } } }}
    />
  );
}
