import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import LoadingButton from '@mui/lab/LoadingButton';

import { handleApiError } from 'src/utils/errorHandler';

import { useChangePasswordMutation } from 'src/store/api/auth-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { PASSWORD_MIN_LENGTH } from 'src/sections/auth/jwt/auth-schemas';

import { ChangePasswordSchema } from './profile-schemas';

const DEFAULT_VALUES = { currentPassword: '', newPassword: '', confirmPassword: '' };

export function ProfileChangePasswordForm() {
  const [changePassword] = useChangePasswordMutation();
  const methods = useForm({ resolver: zodResolver(ChangePasswordSchema), defaultValues: DEFAULT_VALUES });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await changePassword(values).unwrap();
      methods.reset();
      toast.success('Password updated');
    } catch (error) {
      const message = error.data?.errors?.currentPassword;

      if (message) {
        methods.setError('currentPassword', { message }, { shouldFocus: true });
      } else {
        handleApiError(error);
      }
    }
  });

  return (
    <Card sx={{ p: { xs: 2, sm: 3 } }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <Stack spacing={{ xs: 2, sm: 3 }}>
          <Field.Password name="currentPassword" label="Current password" />
          <Field.Password name="newPassword" label="New password" autoComplete="new-password" helperText={`At least ${PASSWORD_MIN_LENGTH} characters`} />
          <Field.Password name="confirmPassword" label="Confirm new password" autoComplete="new-password" />
          <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting} sx={{ alignSelf: 'flex-end' }}>
            Update password
          </LoadingButton>
        </Stack>
      </Form>
    </Card>
  );
}
