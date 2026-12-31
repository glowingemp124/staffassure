import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftDate, formatClockTime, formatShiftPlace } from 'src/utils/workforce';

import { TIMESHEET_STATUS } from 'src/constants/workforce';
import { useApproveTimesheetMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';
import { Form, Field } from 'src/components/hook-form';

const hoursMessage = 'Enter hours from 0.25 to 24';

const ApprovalSchema = zod.object({
  workedHours: zod.number({ message: hoursMessage }).min(0.25, { message: hoursMessage }).max(24, { message: hoursMessage }),
  note: zod.string().trim().min(1, { message: 'Add a short verification note' }),
});

export function TimesheetDialog({ record, onClose }) {
  const [approve] = useApproveTimesheetMutation();
  const { _id, staffName, shift, scheduledHours, workedHours, exception, status, note, clockIn, clockOut, breakMinutes } = record;
  const isApproved = status === TIMESHEET_STATUS.APPROVED;

  const methods = useForm({ resolver: zodResolver(ApprovalSchema), defaultValues: { workedHours: workedHours ?? scheduledHours, note: '' } });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await approve({ id: _id, ...values }).unwrap();
      toast.success('Hours approved');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ pb: 1 }}>{isApproved ? 'Approved hours' : 'Review hours'}</DialogTitle>
        <DialogContent>
          <InfoRow label="Employee" value={staffName} />
          <InfoRow label="Shift" value={formatShiftDate(shift)} />
          <InfoRow label="Position" value={formatShiftPlace(shift)} />
          <InfoRow label="Clock in" value={formatClockTime(clockIn)} />
          <InfoRow label="Clock out" value={clockOut ? formatClockTime(clockOut) : 'Missing'} />
          {breakMinutes > 0 && <InfoRow label="Break" value={`${breakMinutes} min`} />}
          <InfoRow label="Scheduled" value={`${scheduledHours}h`} />
          <InfoRow label="Recorded" value={workedHours === null ? '—' : `${workedHours}h`} />
          <InfoRow label="Exception" value={exception || 'None'} />
          {isApproved && <InfoRow label="Note" value={note} />}
          {!isApproved && (
            <Stack spacing={2} sx={{ mt: 2 }}>
              <Field.Text name="workedHours" label="Confirmed hours" type="number" inputProps={{ step: 0.01 }} />
              <Field.Text name="note" label="Verification note" />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            {isApproved ? 'Close' : 'Cancel'}
          </Button>
          {!isApproved && (
            <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
              Approve hours
            </LoadingButton>
          )}
        </DialogActions>
      </Form>
    </Dialog>
  );
}
