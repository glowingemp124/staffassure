import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import Button from '@mui/material/Button';

import { RouterLink } from 'src/routes/components';

import { useResetPasswordMutation } from 'src/store/api/auth-api';

import { Field } from 'src/components/hook-form';

import { useAuthPortal } from 'src/auth/hooks';

import { AuthForm } from './auth-form';
import { AuthFormHead } from './auth-form-head';
import { BackToSignIn } from './back-to-sign-in';
import { ResetPasswordSchema, PASSWORD_MIN_LENGTH } from './auth-schemas';

export function JwtResetPasswordView() {
  const portal = useAuthPortal();
  const resetToken = useLocation().state?.resetToken;
  const [resetPassword] = useResetPasswordMutation();
  const [isComplete, setIsComplete] = useState(false);

  if (!resetToken) {
    return <Navigate to={portal.paths.forgetPassword} replace />;
  }

  if (isComplete) {
    return (
      <>
        <AuthFormHead icon="solar:check-circle-bold-duotone" title="Password updated" description="You can now sign in with your new password." />
        <Button fullWidth component={RouterLink} href={portal.paths.signIn} state={{ isPasswordReset: true }} replace color="primary" size="large" variant="contained">
          Sign in
        </Button>
      </>
    );
  }

  const handleReset = async ({ password }) => {
    await resetPassword({ resetToken, password }).unwrap();
    setIsComplete(true);
  };

  return (
    <>
      <AuthFormHead step={3} icon="solar:shield-keyhole-bold-duotone" title="Set a new password" description="Choose a password you don’t use anywhere else." />

      <AuthForm schema={ResetPasswordSchema} defaultValues={{ password: '', confirmPassword: '' }} submitLabel="Update password" onSubmit={handleReset}>
        <Field.Password name="password" label="New password" autoComplete="new-password" helperText={`At least ${PASSWORD_MIN_LENGTH} characters`} />
        <Field.Password name="confirmPassword" label="Confirm new password" autoComplete="new-password" />
      </AuthForm>

      <BackToSignIn />
    </>
  );
}
