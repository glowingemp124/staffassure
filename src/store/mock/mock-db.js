import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { ROLES } from 'src/constants/roles';
import { CARE_TYPES, INVITATION_STATUS, DEFAULT_SHIFT_LENGTHS } from 'src/constants/facility';

import { MOCK_PASSWORD, MOCK_SUPER_ADMIN } from './mock-user';

const STORAGE_KEY = 'staffassure-mock-db';

const floor = (careType, name, medTechs, cnas) => ({ id: uuidv4(), careType, name, medTechs, cnas });

const account = (role, name, email, status = INVITATION_STATUS.ACCEPTED) => ({
  _id: uuidv4(),
  role,
  name,
  email,
  status,
  lastSentAt: dayjs().subtract(3, 'day').toISOString(),
  resendCount: 0,
});

const defaultStaffing = {
  chargeNursesPerShift: 1,
  dayShiftStart: 7,
  shiftLengths: DEFAULT_SHIFT_LENGTHS,
  payPeriodDays: 14,
  overtimeThreshold: 40,
  ptoCountsTowardLimit: false,
  prnEligibleForPto: false,
};

export const emptyWorkload = {
  activeEmployees: 0,
  pendingRequests: 0,
  pendingOvertime: 0,
  timesheetsAwaitingReview: 0,
  draftShifts: 0,
};

const createSeed = () => ({
  admin: MOCK_SUPER_ADMIN.basicInfo,
  password: MOCK_PASSWORD,
  facilities: [
    {
      _id: uuidv4(),
      name: 'Willow Park',
      createdAt: dayjs().subtract(14, 'month').toISOString(),
      careType: CARE_TYPES.COMBINED,
      address: '120 Willow Lane, Lakewood',
      phone: '+12025550140',
      email: 'office@willow.example',
      isActive: true,
      staffing: defaultStaffing,
      floors: [
        floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 1', 1, 1),
        floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 2', 1, 1),
        floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 3', 1, 2),
        floor(CARE_TYPES.MEMORY_CARE, 'Floor 1', 1, 4),
      ],
      accounts: [
        account(ROLES.FACILITY_ADMIN, 'Dana Reed', 'dana@willow.example'),
        account(ROLES.FACILITY_DIRECTOR, 'Evelyn Hart', 'evelyn@willow.example'),
        account(ROLES.FACILITY_SUPERVISOR, 'Lucas Park', 'lucas@willow.example'),
      ],
      workload: { activeEmployees: 65, pendingRequests: 3, pendingOvertime: 1, timesheetsAwaitingReview: 5, draftShifts: 0 },
    },
    {
      _id: uuidv4(),
      name: 'Cedar Grove',
      createdAt: dayjs().subtract(3, 'day').toISOString(),
      careType: CARE_TYPES.MEMORY_CARE,
      address: '68 Cedar Drive, Fairview',
      phone: '+12025550160',
      email: 'hello@cedar.example',
      isActive: true,
      staffing: defaultStaffing,
      floors: [floor(CARE_TYPES.MEMORY_CARE, 'Floor 1', 1, 4)],
      accounts: [
        account(ROLES.FACILITY_ADMIN, 'Maya Hall', 'maya@cedar.example', INVITATION_STATUS.PENDING),
        account(ROLES.FACILITY_DIRECTOR, 'Ravi Patel', 'ravi@cedar.example', INVITATION_STATUS.PENDING),
      ],
      workload: emptyWorkload,
    },
    {
      _id: uuidv4(),
      name: 'Maple House',
      createdAt: dayjs().subtract(7, 'month').toISOString(),
      careType: CARE_TYPES.ASSISTED_LIVING,
      address: '42 Maple Road, Lakewood',
      phone: '+12025550164',
      email: 'office@maple.example',
      isActive: true,
      staffing: defaultStaffing,
      floors: [floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 1', 1, 1), floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 2', 1, 1), floor(CARE_TYPES.ASSISTED_LIVING, 'Floor 3', 1, 2)],
      accounts: [
        account(ROLES.FACILITY_ADMIN, 'Mina Cole', 'mina@maple.example'),
        account(ROLES.FACILITY_DIRECTOR, 'Owen Lee', 'owen@maple.example'),
        account(ROLES.FACILITY_SUPERVISOR, 'Zara Reed', 'zara@maple.example'),
      ],
      workload: { activeEmployees: 40, pendingRequests: 1, pendingOvertime: 0, timesheetsAwaitingReview: 0, draftShifts: 0 },
    },
  ],
  activity: [
    { _id: uuidv4(), message: 'Created facility and sent 2 invitations', facilityName: 'Cedar Grove', actor: 'Super Admin', createdAt: dayjs().subtract(3, 'day').toISOString() },
    { _id: uuidv4(), message: 'Facility Admin activated their account', facilityName: 'Willow Park', actor: 'Dana Reed', createdAt: dayjs().subtract(5, 'day').toISOString() },
  ],
});

const toInternationalPhone = (phone, fallback) => (!phone || phone.startsWith('+') ? phone : fallback ?? `+1${phone.replace(/\D/g, '')}`);

const load = () => {
  try {
    const seed = createSeed();
    const stored = { ...seed, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
    const upgradeFacility = (facility) => {
      const original = seed.facilities.find(({ name }) => name === facility.name);
      return {
        ...facility,
        createdAt: facility.createdAt ?? original?.createdAt ?? dayjs().toISOString(),
        phone: toInternationalPhone(facility.phone, original?.phone),
      };
    };
    const admin = { ...stored.admin, phone: toInternationalPhone(stored.admin.phone) };
    return { ...stored, admin, facilities: stored.facilities.map(upgradeFacility) };
  } catch {
    return createSeed();
  }
};

export const db = load();

export const saveDb = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

saveDb();
