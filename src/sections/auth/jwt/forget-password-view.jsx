import { useNavigate } from 'react-router-dom';

import { useForgotPasswordMutation } from 'src/store/api/auth-api';

import { Field } from 'src/components/hook-form';

import { useAuthPortal } from 'src/auth/hooks';

import { AuthForm } from './auth-form';
import { AuthFormHead } from './auth-form-head';
import { BackToSignIn } from './back-to-sign-in';
import { ForgetPasswordSchema } from './auth-schemas';

export function JwtForgetPasswordView() {
  const portal = useAuthPortal();
  const navigate = useNavigate();
  const [forgotPassword] = useForgotPasswordMutation();

  const handleSubmit = async ({ email }) => {
    const { demoCode } = await forgotPassword({ email }).unwrap();
    navigate(portal.paths.verifyPassword, { state: { email, demoCode } });
  };

  return (
    <>
      <AuthFormHead step={1} icon="solar:lock-password-bold-duotone" title="Forgot your password?" description="Enter your work email and we’ll send you a verification code." />

      <AuthForm schema={ForgetPasswordSchema} defaultValues={{ email: portal.prefill.email }} submitLabel="Send code" onSubmit={handleSubmit}>
        <Field.Text name="email" label="Work email" type="email" inputProps={{ autoComplete: 'username' }} />
      </AuthForm>

      <BackToSignIn />
    </>
  );
}
