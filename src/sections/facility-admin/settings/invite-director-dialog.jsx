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

import { useInviteDirectorMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

const DirectorSchema = zod.object({
  name: zod.string().trim().min(1, { message: 'Full name is required' }),
  email: zod.string().trim().toLowerCase().email({ message: 'Enter a valid email address' }),
});

export function InviteDirectorDialog({ onClose }) {
  const [invite] = useInviteDirectorMutation();
  const methods = useForm({ resolver: zodResolver(DirectorSchema), defaultValues: { name: '', email: '' } });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await invite(values).unwrap();
      toast.success(`${values.name} invited`);
      onClose();
    } catch (error) {
      const emailError = error.data?.errors?.email;
      if (emailError) methods.setError('email', { message: emailError });
      else handleApiError(error);
    }
  });

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>Add Facility Director</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Field.Text name="name" label="Full name" />
            <Field.Text name="email" label="Email" type="email" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
            Send invitation
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
