import { z as zod } from 'zod';

import { isPhoneNumber } from 'src/utils/phone';
import { uuidv4 } from 'src/utils/uuidv4';
import { isSameFloorName, getUnitCareTypes, getSupportedFloors, normalizeFloorName } from 'src/utils/facility';

import { ROLES, ROLE_LABELS, FACILITY_ROLES } from 'src/constants/roles';
import { CARE_TYPES, CARE_TYPE_LABELS, OVERTIME_THRESHOLD, DEFAULT_SHIFT_LENGTHS, MAX_POSITIONS_PER_ROLE } from 'src/constants/facility';

const requiredText = (label) =>
  zod
    .string()
    .trim()
    .min(1, { message: `${label} is required` });

export const DetailsSchema = zod.object({
  name: requiredText('Facility name'),
  careType: zod.nativeEnum(CARE_TYPES),
  address: requiredText('Address'),
  location: zod.object({ lat: zod.number(), lng: zod.number() }, { message: 'Choose the address from the list to place it on the map' }),
  email: requiredText('Office email').email({ message: 'Enter a valid email address' }),
  phone: requiredText('Phone').refine(isPhoneNumber, { message: 'Enter a valid phone number' }),
});

const overtimeMessage = `Enter whole hours from ${OVERTIME_THRESHOLD.MIN} to ${OVERTIME_THRESHOLD.MAX}`;

export const StaffingSchema = zod
  .object({
    careType: zod.nativeEnum(CARE_TYPES),
    floors: zod.array(zod.object({ careType: zod.string() }).passthrough()),
    staffing: zod
      .object({
        overtimeThreshold: zod
          .number({ message: overtimeMessage })
          .int({ message: overtimeMessage })
          .min(OVERTIME_THRESHOLD.MIN, { message: overtimeMessage })
          .max(OVERTIME_THRESHOLD.MAX, { message: overtimeMessage }),
      })
      .passthrough(),
  })
  .superRefine(({ careType, floors }, context) => {
    const missing = getUnitCareTypes(careType).filter((type) => !floors.some((floor) => floor.careType === type));

    if (missing.length) {
      context.addIssue({
        code: zod.ZodIssueCode.custom,
        path: ['floors'],
        message: `Add at least one floor for ${missing.map((type) => CARE_TYPE_LABELS[type]).join(' and ')}`,
      });
    }
  });

const AccountSchema = zod.object({ role: zod.string(), name: zod.string().trim(), email: zod.string().trim().toLowerCase() });

export const AccountsSchema = zod.object({ accounts: zod.array(AccountSchema) }).superRefine(({ accounts }, context) => {
  const addIssue = (index, field, message) => context.addIssue({ code: zod.ZodIssueCode.custom, path: ['accounts', index, field], message });

  accounts.forEach(({ role, name, email }, index) => {
    const isRequired = role === ROLES.FACILITY_ADMIN || !!name || !!email;

    if (isRequired && !name) addIssue(index, 'name', `${ROLE_LABELS[role]} name is required`);

    if (isRequired && !email) {
      addIssue(index, 'email', `${ROLE_LABELS[role]} email is required`);
    } else if (email && !zod.string().email().safeParse(email).success) {
      addIssue(index, 'email', 'Enter a valid email address');
    } else if (email && accounts.slice(0, index).some((account) => account.email === email)) {
      addIssue(index, 'email', 'Use a different email for each account');
    }
  });
});

const positionCount = zod
  .number()
  .int({ message: 'Enter a whole number' })
  .min(0, { message: 'Enter 0 or more' })
  .max(MAX_POSITIONS_PER_ROLE, { message: `Enter ${MAX_POSITIONS_PER_ROLE} or less` });

export const createFloorSchema = (otherFloors) =>
  zod
    .object({
      name: requiredText('Floor name').max(40, { message: 'Use 40 characters or fewer' }),
      careType: zod.string(),
      medTechs: positionCount,
      cnas: positionCount,
    })
    .superRefine(({ name, careType, medTechs, cnas }, context) => {
      if (otherFloors.some((floor) => floor.careType === careType && isSameFloorName(floor.name, name))) {
        context.addIssue({ code: zod.ZodIssueCode.custom, path: ['name'], message: 'This name already exists in this unit' });
      }
      if (medTechs + cnas === 0) {
        context.addIssue({ code: zod.ZodIssueCode.custom, path: ['medTechs'], message: 'Add at least one staff position' });
      }
    });

const createFloor = (careType, name, medTechs, cnas) => ({ id: uuidv4(), careType, name, medTechs, cnas });

const createDefaultFloors = () => [
  createFloor(CARE_TYPES.ASSISTED_LIVING, 'Floor 1', 1, 1),
  createFloor(CARE_TYPES.ASSISTED_LIVING, 'Floor 2', 1, 1),
  createFloor(CARE_TYPES.ASSISTED_LIVING, 'Floor 3', 1, 2),
  createFloor(CARE_TYPES.MEMORY_CARE, 'Floor 1', 1, 4),
];

const DEFAULT_STAFFING = {
  chargeNursesPerShift: 1,
  dayShiftStart: 7,
  shiftLengths: DEFAULT_SHIFT_LENGTHS,
  payPeriodDays: 14,
  overtimeThreshold: 40,
  ptoCountsTowardLimit: false,
  prnEligibleForPto: false,
};

export const getFacilityDefaults = (facility) => ({
  name: facility?.name ?? '',
  careType: facility?.careType ?? CARE_TYPES.COMBINED,
  address: facility?.address ?? '',
  location: facility?.location ?? null,
  email: facility?.email ?? '',
  phone: facility?.phone ?? '',
  staffing: facility?.staffing ?? DEFAULT_STAFFING,
  floors: facility?.floors ?? createDefaultFloors(),
  accounts: FACILITY_ROLES.map((role) => {
    const account = facility?.accounts.find((item) => item.role === role);
    return { role, name: account?.name ?? '', email: account?.email ?? '' };
  }),
});

export const toFacilityPayload = (values) => ({
  ...DetailsSchema.parse(values),
  staffing: values.staffing,
  floors: getSupportedFloors(values),
  accounts: AccountsSchema.parse(values).accounts.filter((account) => account.email),
});

export const toFloor = (values, id = uuidv4()) => ({ ...values, id, name: normalizeFloorName(values.name) });
