import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Stack from '@mui/material/Stack';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';

import { MAX_LATE_WINDOW } from 'src/constants/facility';
import { useUpdateLateWindowMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

const message = `Enter whole minutes from 0 to ${MAX_LATE_WINDOW}`;

const LateWindowSchema = zod.object({ lateWindowMinutes: zod.number({ message }).int({ message }).min(0, { message }).max(MAX_LATE_WINDOW, { message }) });

export function LateWindowForm({ staffing }) {
  const [updateLateWindow] = useUpdateLateWindowMutation();
  const methods = useForm({ resolver: zodResolver(LateWindowSchema), defaultValues: { lateWindowMinutes: staffing.lateWindowMinutes } });
  const minutes = methods.watch('lateWindowMinutes');

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await updateLateWindow(values).unwrap();
      toast.success('Late window updated');
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={2} sx={{ mt: 3 }}>
        <Field.Text
          name="lateWindowMinutes"
          label="Late window"
          type="number"
          placeholder="0"
          InputLabelProps={{ shrink: true }}
          helperText={minutes > 0 ? `Staff are late if they clock in more than ${pluralize(minutes, 'minute')} after their shift starts.` : 'Staff are late as soon as their shift starts.'}
          InputProps={{ endAdornment: <InputAdornment position="end">minutes</InputAdornment> }}
        />
        <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting} sx={{ alignSelf: 'flex-start' }}>
          Save late window
        </LoadingButton>
      </Stack>
    </Form>
  );
}
