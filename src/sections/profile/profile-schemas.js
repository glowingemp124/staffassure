import { z as zod } from 'zod';

import { isPhoneNumber } from 'src/utils/phone';

import { newPasswordRule } from 'src/sections/auth/jwt/auth-schemas';

export const GeneralSchema = zod.object({
  name: zod.string().trim().min(1, { message: 'Full name is required' }).max(80, { message: 'Use 80 characters or fewer' }),
  email: zod.string(),
  phone: zod.string().refine((value) => !value || isPhoneNumber(value), { message: 'Enter a valid phone number' }),
});

export const ChangePasswordSchema = zod
  .object({
    currentPassword: zod.string().min(1, { message: 'Current password is required' }),
    newPassword: newPasswordRule,
    confirmPassword: zod.string().min(1, { message: 'Confirm your new password' }),
  })
  .refine((values) => values.newPassword !== values.currentPassword, { message: 'Choose a password different from your current one', path: ['newPassword'] })
  .refine((values) => values.newPassword === values.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });
