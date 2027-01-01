import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { INVITATION_STATUS, DEFAULT_SHIFT_LENGTHS } from 'src/constants/facility';

import { MOCK_FACILITIES } from './data/facilities';
import { MOCK_PLATFORM_ACTIVITY } from './data/activity';
import { geocode } from './mock-places';
import { toActivity, withWorkforce } from './mock-workforce';
import { MOCK_PASSWORD, MOCK_SUPER_ADMIN } from './mock-user';

const STORAGE_KEY = 'staffassure-mock-db';

const DEFAULT_STAFFING = {
  chargeNursesPerShift: 1,
  dayShiftStart: 7,
  shiftLengths: DEFAULT_SHIFT_LENGTHS,
  payPeriodDays: 14,
  overtimeThreshold: 40,
  ptoCountsTowardLimit: false,
  prnEligibleForPto: false,
};

const daysAgo = (days) => dayjs().subtract(days, 'day').toISOString();

export const createAccount = ({ role, name, email, status = INVITATION_STATUS.PENDING }, lastSentAt = dayjs().toISOString()) => ({
  _id: uuidv4(),
  role,
  name,
  email,
  status,
  lastSentAt,
  resendCount: 0,
});

const createFacility = ({ ageInDays, floors, accounts, ...details }) => ({
  ...details,
  _id: uuidv4(),
  isActive: true,
  createdAt: daysAgo(ageInDays),
  staffing: DEFAULT_STAFFING,
  floors: floors.map((floor) => ({ ...floor, id: uuidv4() })),
  accounts: accounts.map((account) => createAccount(account, daysAgo(3))),
});

const createSeed = () => ({
  admin: MOCK_SUPER_ADMIN.basicInfo,
  password: MOCK_PASSWORD,
  passwords: {},
  facilities: MOCK_FACILITIES.map(createFacility),
  activity: MOCK_PLATFORM_ACTIVITY.map(toActivity),
});

const toInternationalPhone = (phone, fallback) => (!phone || phone.startsWith('+') ? phone : fallback ?? `+1${phone.replace(/\D/g, '')}`);

const readStored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

const load = () => {
  const seed = createSeed();
  const stored = { ...seed, ...readStored() };

  const upgradeFacility = (facility) => {
    const original = seed.facilities.find(({ name }) => name === facility.name);
    return withWorkforce({
      ...facility,
      createdAt: facility.createdAt ?? original?.createdAt ?? dayjs().toISOString(),
      phone: toInternationalPhone(facility.phone, original?.phone),
      location: facility.location ?? geocode(facility.address),
    });
  };

  return { ...stored, admin: { ...stored.admin, phone: toInternationalPhone(stored.admin.phone) }, facilities: stored.facilities.map(upgradeFacility) };
};

export const db = load();

export const saveDb = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

saveDb();
