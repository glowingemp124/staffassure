import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { formatShiftDate } from 'src/utils/workforce';
import { handleApiError } from 'src/utils/errorHandler';

import { useLogTimeMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { TimeField } from './time-field';

const breakMessage = 'Enter 0 to 180 minutes';

const LogTimeSchema = zod.object({
  clockIn: zod.string().min(1, { message: 'Enter a time' }),
  clockOut: zod.string().min(1, { message: 'Enter a time' }),
  breakMinutes: zod.number({ message: breakMessage }).int().min(0, { message: breakMessage }).max(180, { message: breakMessage }),
});

const shrink = { InputLabelProps: { shrink: true } };

export function LogTimeDialog({ staffId, item, onClose }) {
  const [logTime] = useLogTimeMutation();
  const methods = useForm({
    resolver: zodResolver(LogTimeSchema),
    defaultValues: { clockIn: `${String(item.startHour % 24).padStart(2, '0')}:00`, clockOut: '', breakMinutes: 0 },
  });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await logTime({ id: staffId, slotId: item.id, ...values }).unwrap();
      toast.success('Hours sent for approval');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ pb: 1 }}>Log hours</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            {formatShiftDate(item.shift)}, {item.shift.time}
          </Typography>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TimeField name="clockIn" label="Clock in" />
              <TimeField name="clockOut" label="Clock out" />
            </Stack>
            <Field.Text name="breakMinutes" label="Break (minutes)" type="number" placeholder="0" {...shrink} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
            Send hours
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
