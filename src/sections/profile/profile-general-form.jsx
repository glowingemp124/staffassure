import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import LoadingButton from '@mui/lab/LoadingButton';

import { handleApiError } from 'src/utils/errorHandler';

import { updateBasicInfo } from 'src/store/slices/userSlice';
import { useUpdateProfileMutation } from 'src/store/api/auth-api';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { ProfilePhoto } from './profile-photo';
import { GeneralSchema } from './profile-schemas';

export function ProfileGeneralForm({ profile, role }) {
  const dispatch = useDispatch();
  const [updateProfile] = useUpdateProfileMutation();

  const methods = useForm({
    resolver: zodResolver(GeneralSchema),
    values: { name: profile.name, email: profile.email, phone: profile.phone ?? '' },
    resetOptions: { keepDirtyValues: true },
  });
  const { isDirty, isSubmitting } = methods.formState;

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      const saved = await updateProfile(values).unwrap();
      dispatch(updateBasicInfo(saved));
      methods.reset({ name: saved.name, email: saved.email, phone: saved.phone ?? '' });
      toast.success('Profile updated');
    } catch (error) {
      handleApiError(error);
    }
  });

  return (
    <Card sx={{ p: { xs: 2, sm: 3 } }}>
      <ProfilePhoto profile={profile} role={role} />

      <Form methods={methods} onSubmit={onSubmit}>
        <Box sx={{ gap: { xs: 2, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
          <Field.Text name="name" label="Full name" inputProps={{ autoComplete: 'name' }} />
          <Field.Phone key={profile.phone} name="phone" label="Phone" />
          <Field.Text name="email" label="Email" disabled helperText="You sign in with this email, so it can’t be changed here." sx={{ gridColumn: '1 / -1' }} />
        </Box>
        <Stack alignItems="flex-end" sx={{ mt: 3 }}>
          <LoadingButton type="submit" variant="contained" color="primary" loading={isSubmitting} disabled={!isDirty}>
            Save changes
          </LoadingButton>
        </Stack>
      </Form>
    </Card>
  );
}
