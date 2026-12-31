import dayjs from 'dayjs';
import { z as zod } from 'zod';

import { isPhoneNumber } from 'src/utils/phone';

import { WEEKDAYS, STAFF_ROLES, EMPLOYMENT_TYPES, MAX_CONTRACTED_HOURS, STAFF_ROLE_OPTIONS, DEFAULT_CONTRACTED_HOURS } from 'src/constants/workforce';

const requiredText = (label) =>
  zod
    .string()
    .trim()
    .min(1, { message: `${label} is required` });

const staffFields = {
  name: requiredText('Full name'),
  email: requiredText('Email').toLowerCase().email({ message: 'Enter a valid email address' }),
  phone: requiredText('Phone').refine(isPhoneNumber, { message: 'Enter a valid phone number' }),
  employeeId: zod.string().trim(),
  role: zod.nativeEnum(STAFF_ROLES),
  customQualification: zod.string().trim(),
  credentialNumber: requiredText('Credential number'),
  credentialExpiry: zod
    .string()
    .refine((value) => dayjs(value).isValid(), { message: 'Enter the expiry date' })
    .transform((value) => dayjs(value).format('YYYY-MM-DD')),
  employmentType: zod.nativeEnum(EMPLOYMENT_TYPES),
  contractedHours: zod.number().min(0, { message: 'Enter a valid number of hours' }).max(MAX_CONTRACTED_HOURS, { message: `Enter ${MAX_CONTRACTED_HOURS} hours or fewer` }),
  homeUnitId: requiredText('Home unit'),
  workingDays: zod.array(zod.number()).min(1, { message: 'Choose at least one day' }),
  preferredShifts: zod.array(zod.number()),
  canFloat: zod.boolean(),
  inBackupPool: zod.boolean(),
};

const checkStaff = ({ role, customQualification, employmentType, contractedHours }, ctx) => {
  const addIssue = (path, message) => ctx.addIssue({ code: zod.ZodIssueCode.custom, path: [path], message });

  if (role === STAFF_ROLES.OTHER) {
    const listed = STAFF_ROLE_OPTIONS.find(({ label }) => label.toLowerCase() === customQualification.toLowerCase());
    if (!customQualification) addIssue('customQualification', 'Enter the qualification');
    else if (listed) addIssue('customQualification', listed.value === STAFF_ROLES.OTHER ? 'Enter the qualification' : `Choose ${listed.label} from the list instead`);
  }
  if (employmentType !== EMPLOYMENT_TYPES.PRN && !contractedHours) addIssue('contractedHours', 'Weekly contracted hours are required');
};

export const StaffSchema = zod.object(staffFields).superRefine(checkStaff);

/** Invited employees add their own phone number when they accept. */
export const StaffInviteSchema = zod.object({ ...staffFields, phone: zod.string() }).superRefine(checkStaff);

export const getStaffDefaults = (person) => ({
  name: person?.name ?? '',
  email: person?.email ?? '',
  phone: person?.phone ?? '',
  employeeId: person?.employeeId ?? '',
  role: person?.role ?? STAFF_ROLES.CNA,
  customQualification: person?.customQualification ?? '',
  credentialNumber: person?.credentialNumber ?? '',
  credentialExpiry: person?.credentialExpiry ?? dayjs().add(1, 'year').format('YYYY-MM-DD'),
  employmentType: person?.employmentType ?? EMPLOYMENT_TYPES.FULL_TIME,
  contractedHours: person?.contractedHours ?? DEFAULT_CONTRACTED_HOURS[EMPLOYMENT_TYPES.FULL_TIME],
  homeUnitId: person?.homeUnitId ?? '',
  workingDays: person?.workingDays ?? WEEKDAYS.map((_, day) => day),
  preferredShifts: person?.preferredShifts ?? [],
  canFloat: person?.canFloat ?? true,
  inBackupPool: person?.inBackupPool ?? false,
});
