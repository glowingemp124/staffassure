import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';

import { CONFIG } from 'src/config-global';
import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { stylesMode } from 'src/theme/styles';
import { setUser } from 'src/store/slices/userSlice';
import { useLoginMutation } from 'src/store/api/auth-api';

import { Field } from 'src/components/hook-form';

import { AuthForm } from './auth-form';
import { SignInSchema } from './auth-schemas';
import { AuthFormHead } from './auth-form-head';

export function JwtSignInView() {
  const dispatch = useDispatch();
  const [login] = useLoginMutation();
  const isPasswordReset = useLocation().state?.isPasswordReset;

  const { email, password } = CONFIG.auth.prefill;
  const defaultValues = { email, password: isPasswordReset ? '' : password };

  const handleSignIn = async (credentials) => {
    dispatch(setUser(await login(credentials).unwrap()));
  };

  return (
    <>
      <AuthFormHead title="Welcome back" description="Sign in to manage your facilities and staffing." />

      <AuthForm schema={SignInSchema} defaultValues={defaultValues} submitLabel="Sign in" onSubmit={handleSignIn}>
        <Field.Text name="email" label="Work email" type="email" inputProps={{ autoComplete: 'username' }} />
        <Stack spacing={1.5}>
          <Field.Password name="password" label="Password" />
          <Link component={RouterLink} href={paths.auth.jwt.forgetPassword} variant="subtitle2" sx={{ alignSelf: 'flex-end', [stylesMode.dark]: { color: 'primary.light' } }}>
            Forgot password?
          </Link>
        </Stack>
      </AuthForm>
    </>
  );
}
