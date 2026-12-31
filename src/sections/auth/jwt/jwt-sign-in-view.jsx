import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/config-global';
import { stylesMode } from 'src/theme/styles';
import { AUTH_PORTALS } from 'src/constants/auth';
import { setUser } from 'src/store/slices/userSlice';
import { useLoginMutation } from 'src/store/api/auth-api';

import { Field } from 'src/components/hook-form';

import { useAuthPortal } from 'src/auth/hooks';

import { AuthForm } from './auth-form';
import { SignInSchema } from './auth-schemas';
import { AuthFormHead } from './auth-form-head';
import { DemoRolePicker } from './demo-role-picker';

const linkSx = { [stylesMode.dark]: { color: 'primary.light' } };

const PORTAL_TEXT = {
  [AUTH_PORTALS.FACILITY]: {
    title: 'Welcome back',
    description: 'Sign in to manage your facility’s schedule and staff.',
  },
  [AUTH_PORTALS.ADMIN]: {
    title: 'Admin sign in',
    description: 'Manage facilities and their accounts.',
  },
};

export function JwtSignInView() {
  const portal = useAuthPortal();
  const dispatch = useDispatch();
  const [login] = useLoginMutation();
  const isPasswordReset = useLocation().state?.isPasswordReset;

  const { email, password } = portal.prefill;
  const { title, description } = PORTAL_TEXT[portal.id];
  const isAdminPortal = portal.id === AUTH_PORTALS.ADMIN;
  const defaultValues = { email, password: isPasswordReset ? '' : password };

  const handleSignIn = async (credentials) => {
    dispatch(setUser(await login({ ...credentials, portal: portal.id }).unwrap()));
  };

  return (
    <>
      <AuthFormHead title={title} description={description} />

      <AuthForm key={portal.id} schema={SignInSchema} defaultValues={defaultValues} submitLabel="Sign in" onSubmit={handleSignIn}>
        {CONFIG.api.useMock && !isAdminPortal && <DemoRolePicker withPassword={!isPasswordReset} />}
        <Field.Text name="email" label="Work email" type="email" inputProps={{ autoComplete: 'username' }} />
        <Stack spacing={1.5}>
          <Field.Password name="password" label="Password" />
          <Link component={RouterLink} href={portal.paths.forgetPassword} variant="subtitle2" sx={{ alignSelf: 'flex-end', ...linkSx }}>
            Forgot password?
          </Link>
        </Stack>
      </AuthForm>

      {isAdminPortal && (
        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}>
          Do you work at a facility?{' '}
          <Link component={RouterLink} href={paths.auth.jwt.signIn} variant="subtitle2" sx={linkSx}>
            Facility sign in
          </Link>
        </Typography>
      )}
    </>
  );
}
