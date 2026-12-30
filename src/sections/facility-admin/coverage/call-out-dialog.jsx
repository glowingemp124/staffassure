import dayjs from 'dayjs';
import { useState } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { today } from 'src/utils/format-time';
import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftPlace } from 'src/utils/workforce';

import { SHIFTS } from 'src/constants/facility';
import { SLOT_STATUS, CALL_OUT_REASONS } from 'src/constants/workforce';
import { useGetScheduleQuery, useRecordCallOutMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';

export function CallOutDialog({ onClose }) {
  const [date, setDate] = useState(today('YYYY-MM-DD'));
  const [shiftIndex, setShiftIndex] = useState(0);
  const [slotId, setSlotId] = useState('');
  const [reason, setReason] = useState(CALL_OUT_REASONS[0]);
  const { data, isFetching } = useGetScheduleQuery({ date });
  const [recordCallOut, { isLoading }] = useRecordCallOutMutation();

  const slots = (data?.slots ?? []).filter(
    ({ shift, status, isPast, ...slot }) => shift.date === date && slot.shiftIndex === shiftIndex && status === SLOT_STATUS.PUBLISHED && !isPast
  );
  const selectedId = slots.some(({ id }) => id === slotId) ? slotId : '';

  const getHelperText = () => {
    if (isFetching) return 'Loading the schedule…';
    return slots.length ? ' ' : 'No one can be called out for this shift.';
  };

  const handleSubmit = async () => {
    try {
      const { notified } = await recordCallOut({ id: selectedId, reason }).unwrap();
      toast.success(notified ? `Call-out recorded. ${pluralize(notified, 'person', 'people')} notified.` : 'Call-out recorded. No one is available to notify.');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <DialogTitle>Record call-out</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Stack direction="row" spacing={2}>
            <DatePicker
              disablePast
              label="Date"
              value={dayjs(date)}
              format="DD MMM YYYY"
              onChange={(value) => value?.isValid() && setDate(value.format('YYYY-MM-DD'))}
              slotProps={{ textField: { fullWidth: true } }}
            />
            <TextField select fullWidth label="Shift" value={shiftIndex} onChange={(event) => setShiftIndex(event.target.value)}>
              {SHIFTS.map((name, index) => (
                <MenuItem key={name} value={index}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <TextField select fullWidth label="Employee" value={selectedId} disabled={!slots.length} helperText={getHelperText()} onChange={(event) => setSlotId(event.target.value)}>
            {slots.map(({ id, staff, shift }) => (
              <MenuItem key={id} value={id}>
                {staff.name}, {formatShiftPlace(shift)}
              </MenuItem>
            ))}
          </TextField>
          <TextField select fullWidth label="Reason" value={reason} onChange={(event) => setReason(event.target.value)}>
            {CALL_OUT_REASONS.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <LoadingButton variant="contained" color="primary" loading={isLoading} disabled={!selectedId} onClick={handleSubmit}>
          Record call-out
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
