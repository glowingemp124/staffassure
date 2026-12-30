import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { handleApiError } from 'src/utils/errorHandler';
import { formatHour, getShiftWindows } from 'src/utils/facility';

import { SHIFTS, HOURS_PER_DAY } from 'src/constants/facility';
import { useUpdateShiftHoursMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';

const MAX_SHIFT_HOURS = 16;

export function ShiftLengthsForm({ staffing }) {
  const [dayShiftStart, setDayShiftStart] = useState(staffing.dayShiftStart);
  const [shiftLengths, setShiftLengths] = useState(staffing.shiftLengths);
  const [updateShifts, { isLoading }] = useUpdateShiftHoursMutation();

  const total = shiftLengths.reduce((sum, hours) => sum + hours, 0);
  const isValid = total === HOURS_PER_DAY && shiftLengths.every((hours) => Number.isInteger(hours) && hours >= 1 && hours <= MAX_SHIFT_HOURS);

  const handleSave = async () => {
    try {
      await updateShifts({ dayShiftStart, shiftLengths }).unwrap();
      toast.success('Shift lengths updated');
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, maxWidth: 820 }}>
      <Box sx={{ gap: 2, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' } }}>
        <TextField select label="Start of day" value={dayShiftStart} onChange={(event) => setDayShiftStart(event.target.value)}>
          {Array.from({ length: HOURS_PER_DAY }, (_, hour) => (
            <MenuItem key={hour} value={hour}>
              {formatHour(hour)}
            </MenuItem>
          ))}
        </TextField>
        {SHIFTS.map((name, index) => (
          <TextField
            key={name}
            type="number"
            label={`${name} hours`}
            value={shiftLengths[index] || ''}
            inputProps={{ min: 1, max: MAX_SHIFT_HOURS }}
            onChange={(event) => setShiftLengths(shiftLengths.map((hours, position) => (position === index ? Number(event.target.value) : hours)))}
          />
        ))}
      </Box>

      {isValid ? (
        <Box sx={{ mt: 2 }}>
          {getShiftWindows({ dayShiftStart, shiftLengths }).map(({ name, label }) => (
            <InfoRow key={name} label={name} value={label} />
          ))}
        </Box>
      ) : (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Shifts must be 1 to {MAX_SHIFT_HOURS} whole hours and total {HOURS_PER_DAY}. They total {total} now.
        </Alert>
      )}
      <Alert severity="info" sx={{ mt: 2 }}>
        This changes existing schedules and weekly hours. Review overtime before publishing.
      </Alert>
      <LoadingButton variant="contained" color="primary" disabled={!isValid} loading={isLoading} onClick={handleSave} sx={{ mt: 2 }}>
        Update shifts
      </LoadingButton>
    </Card>
  );
}
