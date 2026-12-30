import { z as zod } from 'zod';

const email = zod.string().trim().toLowerCase().min(1, { message: 'Email is required' }).email({ message: 'Enter a valid email address' });

export const PASSWORD_MIN_LENGTH = 8;

export const VERIFICATION_CODE_LENGTH = 6;

export const newPasswordRule = zod.string().min(PASSWORD_MIN_LENGTH, { message: `Use at least ${PASSWORD_MIN_LENGTH} characters` });

export const SignInSchema = zod.object({
  email,
  password: zod.string().min(1, { message: 'Password is required' }),
});

export const ForgetPasswordSchema = zod.object({ email });

export const VerifyCodeSchema = zod.object({
  code: zod.string().regex(new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`), { message: `Enter the ${VERIFICATION_CODE_LENGTH}-digit code` }),
});

export const ResetPasswordSchema = zod
  .object({
    password: newPasswordRule,
    confirmPassword: zod.string().min(1, { message: 'Confirm your new password' }),
  })
  .refine((values) => values.password === values.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });
