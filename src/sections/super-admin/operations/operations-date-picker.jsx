import dayjs from 'dayjs';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { useResponsive } from 'src/hooks/use-responsive';

export function OperationsDatePicker({ date, onChange }) {
  const isPhone = useResponsive('down', 'sm');

  return (
    <DatePicker
      label="Date"
      value={dayjs(date)}
      onAccept={onChange}
      format={isPhone ? 'DD MMM YYYY' : 'ddd, DD MMM YYYY'}
      slotProps={{ textField: { size: 'small', sx: { width: { xs: 'auto', sm: 210 }, flexBasis: { xs: 144, sm: 'auto' } } } }}
    />
  );
}
