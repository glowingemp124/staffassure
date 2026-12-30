import dayjs from 'dayjs';
import { z as zod } from 'zod';

import { isPhoneNumber } from 'src/utils/phone';

import { STAFF_ROLES, EMPLOYMENT_TYPES } from 'src/constants/workforce';

const requiredText = (label) =>
  zod
    .string()
    .trim()
    .min(1, { message: `${label} is required` });

export const StaffSchema = zod.object({
  name: requiredText('Full name'),
  email: requiredText('Email').toLowerCase().email({ message: 'Enter a valid email address' }),
  phone: requiredText('Phone').refine(isPhoneNumber, { message: 'Enter a valid phone number' }),
  role: zod.nativeEnum(STAFF_ROLES),
  employmentType: zod.nativeEnum(EMPLOYMENT_TYPES),
  homeUnitId: requiredText('Home unit'),
  canFloat: zod.boolean(),
  inBackupPool: zod.boolean(),
  credentialExpiry: zod
    .string()
    .refine((value) => dayjs(value).isValid(), { message: 'Enter the expiry date' })
    .transform((value) => dayjs(value).format('YYYY-MM-DD')),
});

/** Invited employees add their own phone number when they accept. */
export const StaffInviteSchema = StaffSchema.extend({ phone: zod.string() });

export const getStaffDefaults = (person) => ({
  name: person?.name ?? '',
  email: person?.email ?? '',
  phone: person?.phone ?? '',
  role: person?.role ?? STAFF_ROLES.CNA,
  employmentType: person?.employmentType ?? EMPLOYMENT_TYPES.FULL_TIME,
  homeUnitId: person?.homeUnitId ?? '',
  canFloat: person?.canFloat ?? true,
  inBackupPool: person?.inBackupPool ?? false,
  credentialExpiry: person?.credentialExpiry ?? dayjs().add(1, 'year').format('YYYY-MM-DD'),
});
