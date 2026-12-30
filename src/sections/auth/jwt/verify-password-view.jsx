import { useState, useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import { stylesMode } from 'src/theme/styles';

import { handleApiError } from 'src/utils/errorHandler';

import { useVerifyCodeMutation, useForgotPasswordMutation } from 'src/store/api/auth-api';

import { toast } from 'src/components/snackbar';
import { Field } from 'src/components/hook-form';

import { useAuthPortal } from 'src/auth/hooks';

import { DemoCode } from './demo-code';
import { AuthForm } from './auth-form';
import { AuthFormHead } from './auth-form-head';
import { BackToSignIn } from './back-to-sign-in';
import { VerifyCodeSchema, VERIFICATION_CODE_LENGTH } from './auth-schemas';

const RESEND_DELAY_SECONDS = 30;

export function JwtVerifyPasswordView() {
  const portal = useAuthPortal();
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email;
  const [verifyCode] = useVerifyCodeMutation();
  const [resendCode, { isLoading: isResending }] = useForgotPasswordMutation();
  const [demoCode, setDemoCode] = useState(state?.demoCode);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_DELAY_SECONDS);

  useEffect(() => {
    if (!secondsLeft) return undefined;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  if (!email) {
    return <Navigate to={portal.paths.forgetPassword} replace />;
  }

  const handleVerify = async ({ code }) => {
    const { resetToken } = await verifyCode({ email, code }).unwrap();
    navigate(portal.paths.resetPassword, { replace: true, state: { resetToken } });
  };

  const handleResend = async () => {
    try {
      const response = await resendCode({ email }).unwrap();
      setDemoCode(response.demoCode);
      setSecondsLeft(RESEND_DELAY_SECONDS);
      toast.success('A new code is on its way');
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <>
      <AuthFormHead
        step={2}
        icon="solar:letter-bold-duotone"
        title="Check your email"
        description={`If an account exists for ${email}, you’ll receive a ${VERIFICATION_CODE_LENGTH}-digit code shortly.`}
      />

      {demoCode && <DemoCode code={demoCode} />}

      <AuthForm schema={VerifyCodeSchema} defaultValues={{ code: '' }} submitLabel="Verify code" onSubmit={handleVerify}>
        <Field.Code name="code" length={VERIFICATION_CODE_LENGTH} />
      </AuthForm>

      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}>
        Didn’t get a code?{' '}
        {secondsLeft ? (
          `Resend in ${secondsLeft}s`
        ) : (
          <Link component="button" type="button" variant="subtitle2" disabled={isResending} sx={{ [stylesMode.dark]: { color: 'primary.light' } }} onClick={handleResend}>
            Resend code
          </Link>
        )}
      </Typography>

      <BackToSignIn />
    </>
  );
}
