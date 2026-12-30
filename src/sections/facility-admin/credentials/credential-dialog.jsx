import dayjs from 'dayjs';
import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { handleApiError } from 'src/utils/errorHandler';

import { useUpdateCredentialMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

const CredentialSchema = zod.object({
  credentialExpiry: zod
    .string()
    .refine((value) => dayjs(value).isAfter(dayjs(), 'day'), { message: 'Enter a date in the future' })
    .transform((value) => dayjs(value).format('YYYY-MM-DD')),
});

export function CredentialDialog({ person, onClose }) {
  const [updateCredential] = useUpdateCredentialMutation();
  const methods = useForm({ resolver: zodResolver(CredentialSchema), defaultValues: { credentialExpiry: dayjs().add(1, 'year').format('YYYY-MM-DD') } });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await updateCredential({ id: person._id, ...values }).unwrap();
      toast.success('Credential updated');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>Renew credential for {person.name}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <Field.DatePicker name="credentialExpiry" label="New expiry date" />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
            Save
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
