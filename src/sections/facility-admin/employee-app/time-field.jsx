import dayjs from 'dayjs';
import { Controller, useFormContext } from 'react-hook-form';

import { TimePicker } from '@mui/x-date-pickers/TimePicker';

/** Stores the time as `HH:mm`. */
export function TimeField({ name, label }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ref }, fieldState: { error } }) => (
        <TimePicker
          label={label}
          inputRef={ref}
          value={value ? dayjs(`2000-01-01T${value}`) : null}
          onChange={(time) => onChange(time?.isValid() ? time.format('HH:mm') : '')}
          slotProps={{ textField: { fullWidth: true, error: !!error, helperText: error?.message } }}
        />
      )}
    />
  );
}
