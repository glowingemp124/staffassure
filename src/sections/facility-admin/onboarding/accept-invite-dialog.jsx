import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { isPhoneNumber } from 'src/utils/phone';
import { handleApiError } from 'src/utils/errorHandler';

import { APP } from 'src/constants/app';
import { STAFF_ROLE_LABELS } from 'src/constants/workforce';
import { useAcceptStaffInvitationMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

const AcceptSchema = zod.object({ phone: zod.string().refine(isPhoneNumber, { message: 'Enter a valid phone number' }) });

/** Shows what the employee receives, and lets the demo accept it for them. */
export function AcceptInviteDialog({ person, onClose }) {
  const [accept] = useAcceptStaffInvitationMutation();
  const methods = useForm({ resolver: zodResolver(AcceptSchema), defaultValues: { phone: person.phone ?? '' } });

  const onSubmit = methods.handleSubmit(async ({ phone }) => {
    try {
      await accept({ id: person._id, phone }).unwrap();
      toast.success(`${person.name} can now be scheduled`);
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ pb: 1 }}>Invitation preview</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Hi {person.name.split(' ')[0]}, you’re invited to join {APP.NAME} as {STAFF_ROLE_LABELS[person.role]}. Confirm your phone number to see your shifts.
          </Typography>
          <Field.Phone name="phone" label="Phone" />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Close
          </Button>
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
            Accept as employee
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
