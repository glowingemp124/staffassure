import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';
import { pluralize, getSupportedFloors } from 'src/utils/facility';

import { ROLES, ROLE_LABELS, FACILITY_ROLES } from 'src/constants/roles';
import { FACILITY_STATUS, INVITATION_STATUS } from 'src/constants/facility';

import { API_ROUTES } from '../apiRoutes';
import { getDrafts, createSchedule } from './mock-schedule';
import { MockApiError } from './mock-error';
import { searchPlaces } from './mock-places';
import { db, saveDb, createAccount } from './mock-db';
import { listResponse, countByStatus } from './mock-list';
import { facilityAdminRoutes } from './mock-facility-handlers';
import { getWorkload, createEmptyWorkforce } from './mock-workforce';
import { MOCK_RESET_TOKEN, MOCK_VERIFICATION_CODE } from './mock-user';
import { signIn, getPassword, setPassword, toBasicInfo, startPeekSession } from './mock-session';
import { getShiftBoard, getPeriodReport } from './mock-dashboard';
import { sumCoverage, getFacilityCoverage } from './mock-coverage';

const ROUTES = API_ROUTES.SUPER_ADMIN;

const getStatus = ({ isActive, accounts }) => {
  if (!isActive) return FACILITY_STATUS.INACTIVE;
  const admin = accounts.find((account) => account.role === ROLES.FACILITY_ADMIN);
  return admin?.status === INVITATION_STATUS.ACCEPTED ? FACILITY_STATUS.ACTIVE : FACILITY_STATUS.AWAITING_ADMIN;
};

const toFacility = ({ staff, teams, assignments, requests, timesheets, activity, scheduleSeed, sampledOn, alerts, layout, permissions, ...facility }) => ({
  ...facility,
  status: getStatus(facility),
  staffCount: staff.length,
});

const toInvitation = (facility, account) => ({
  ...account,
  facilityId: facility._id,
  facilityName: facility.name,
  status: facility.isActive || account.status === INVITATION_STATUS.ACCEPTED ? account.status : INVITATION_STATUS.PAUSED,
});

const getInvitations = () => db.facilities.flatMap((facility) => facility.accounts.map((account) => toInvitation(facility, account)));

const countPendingInvitations = () => getInvitations().filter((invitation) => invitation.status === INVITATION_STATUS.PENDING).length;

const findFacility = (id) => {
  const facility = db.facilities.find((item) => item._id === id);
  if (!facility) throw new MockApiError(404, 'Facility not found');
  return facility;
};

const logActivity = (facility, message) => {
  db.activity.unshift({
    _id: uuidv4(),
    message,
    facilityName: facility.name,
    actor: db.admin.name,
    createdAt: dayjs().toISOString(),
  });
};

const assertUniqueName = (name, ignoredId) => {
  if (db.facilities.some((facility) => facility._id !== ignoredId && facility.name.toLowerCase() === name.toLowerCase())) {
    const message = 'This facility name is already in use';
    throw new MockApiError(409, message, { name: message });
  }
};

const mergeAccounts = (accounts, current = []) =>
  accounts.map(({ role, name, email }) => {
    const existing = current.find((account) => account.role === role && account.email === email);
    return existing ? { ...existing, name } : createAccount({ role, name, email });
  });

const login = ({ body }) => ({ data: signIn(body) });

const forgotPassword = () => ({ message: 'If an account exists, a code has been sent', demoCode: MOCK_VERIFICATION_CODE });

const verifyCode = ({ body }) => {
  if (body.code !== MOCK_VERIFICATION_CODE) {
    throw new MockApiError(400, 'This code is incorrect or has expired');
  }
  return { data: { resetToken: `${MOCK_RESET_TOKEN}:${body.email}` } };
};

const resetPassword = ({ body }) => {
  const [token, email] = (body.resetToken ?? '').split(':');
  if (token !== MOCK_RESET_TOKEN || !email) {
    throw new MockApiError(400, 'This reset request has expired. Please start again.');
  }
  setPassword(email, body.password);
  return { message: 'Password updated' };
};

const saveProfile = ({ user }, changes) => {
  Object.assign(user, changes);
  return { data: toBasicInfo(user) };
};

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new MockApiError(400, 'This photo could not be read'));
    reader.readAsDataURL(file);
  });

const changePassword = ({ body: { currentPassword, newPassword }, session: { user } }) => {
  if (currentPassword !== getPassword(user.email)) {
    const message = 'Your current password is incorrect';
    throw new MockApiError(400, message, { currentPassword: message });
  }
  setPassword(user.email, newPassword);
  return { message: 'Password updated' };
};

const createFacility = ({ body }) => {
  assertUniqueName(body.name);
  const facility = {
    ...createEmptyWorkforce(body),
    ...body,
    _id: uuidv4(),
    isActive: true,
    createdAt: dayjs().toISOString(),
    floors: getSupportedFloors(body),
    accounts: mergeAccounts(body.accounts),
  };
  db.facilities.unshift(facility);
  logActivity(facility, `Created facility and sent ${pluralize(facility.accounts.length, 'invitation')}`);
  return { data: toFacility(facility) };
};

const updateFacility = ({ body, params: [id] }) => {
  const facility = findFacility(id);
  assertUniqueName(body.name, id);

  const isLocked = facility.staff.length > 0;
  const { ptoCountsTowardLimit, prnEligibleForPto } = body.staffing;
  const structure = isLocked
    ? { careType: facility.careType, floors: facility.floors, staffing: { ...facility.staffing, ptoCountsTowardLimit, prnEligibleForPto } }
    : { floors: getSupportedFloors(body), staffing: { ...facility.staffing, ...body.staffing } };

  const knownIds = facility.accounts.map((account) => account._id);
  Object.assign(facility, body, structure, { accounts: mergeAccounts(body.accounts, facility.accounts) });

  const invited = facility.accounts.filter((account) => !knownIds.includes(account._id)).length;
  logActivity(facility, invited ? `Updated facility and sent ${pluralize(invited, 'invitation')}` : 'Updated facility');
  return { data: toFacility(facility) };
};

const updateFacilityStatus = ({ body, params: [id] }) => {
  const facility = findFacility(id);
  facility.isActive = body.isActive;
  logActivity(facility, body.isActive ? 'Reactivated facility' : 'Deactivated facility');
  return { data: toFacility(facility) };
};

const peekFacility = ({ params: [id] }) => {
  const facility = findFacility(id);
  const session = startPeekSession(facility);
  logActivity(facility, 'Opened facility in peek mode');
  return { data: session };
};

const resendInvitation = ({ params: [id] }) => {
  const facility = db.facilities.find((item) => item.accounts.some((account) => account._id === id));
  if (!facility) throw new MockApiError(404, 'Invitation not found');

  const account = facility.accounts.find((item) => item._id === id);
  if (toInvitation(facility, account).status !== INVITATION_STATUS.PENDING) {
    throw new MockApiError(409, 'Only pending invitations can be resent');
  }
  account.lastSentAt = dayjs().toISOString();
  account.resendCount += 1;
  logActivity(facility, `Resent ${ROLE_LABELS[account.role]} invitation to ${account.email}`);
  return { data: toInvitation(facility, account) };
};

const getStats = () => {
  const counts = countByStatus(db.facilities.map(toFacility));
  return {
    data: {
      total: db.facilities.length,
      active: counts[FACILITY_STATUS.ACTIVE] ?? 0,
      inactive: counts[FACILITY_STATUS.INACTIVE] ?? 0,
      pendingInvitations: countPendingInvitations(),
    },
  };
};

const getDashboard = ({ query: { date, period } }) => {
  const facilities = db.facilities.map(toFacility);
  const invitations = getInvitations();
  const active = db.facilities
    .filter((facility) => getStatus(facility) === FACILITY_STATUS.ACTIVE)
    .map((facility) => ({ facility, workload: getWorkload(facility), today: getFacilityCoverage(facility, date) }));

  const sumWorkload = (key) => active.reduce((total, { workload }) => total + workload[key], 0);

  return {
    data: {
      date,
      facilities: { total: facilities.length, byStatus: countByStatus(facilities) },
      invitations: {
        byStatus: countByStatus(invitations),
        byRole: FACILITY_ROLES.map((role) => ({ role, byStatus: countByStatus(invitations.filter((invitation) => invitation.role === role)) })),
      },
      workload: {
        activeEmployees: sumWorkload('activeEmployees'),
        pendingRequests: sumWorkload('pendingRequests'),
        pendingOvertime: sumWorkload('pendingOvertime'),
        timesheetsAwaitingReview: sumWorkload('timesheetsAwaitingReview'),
      },
      today: {
        ...sumCoverage(active.map(({ today }) => today.coverage)),
        facilities: active.map(({ facility, today }) => ({
          _id: facility._id,
          name: facility.name,
          careType: facility.careType,
          staffCount: facility.staff.length,
          isScheduled: today.isScheduled,
          coverage: today.coverage,
        })),
      },
      shiftBoard: getShiftBoard(active.map(({ facility }) => facility)),
      period: getPeriodReport(
        db.facilities,
        active.map(({ facility }) => facility),
        { date, period }
      ),
      pendingInvitations: invitations
        .filter((invitation) => invitation.status === INVITATION_STATUS.PENDING)
        .sort((a, b) => dayjs(a.lastSentAt).diff(b.lastSentAt))
        .slice(0, 4),
      recentActivity: db.activity.slice(0, 5),
    },
  };
};

const getOperations = ({ query: { date } }) => {
  const facilities = db.facilities
    .filter((facility) => getStatus(facility) === FACILITY_STATUS.ACTIVE)
    .map((facility) => {
      const { isScheduled, coverage } = getFacilityCoverage(facility, date);
      const { pendingRequests, pendingOvertime } = getWorkload(facility);
      return { _id: facility._id, name: facility.name, careType: facility.careType, isScheduled, coverage, pendingRequests, pendingOvertime };
    });

  const sum = (getValue) => facilities.reduce((total, facility) => total + getValue(facility), 0);

  return {
    data: {
      date,
      facilities,
      totals: {
        total: sum((item) => item.coverage.total),
        filled: sum((item) => item.coverage.filled),
        open: sum((item) => item.coverage.open),
        callOuts: sum((item) => item.coverage.callOuts),
        pendingOvertime: sum((item) => item.pendingOvertime),
      },
      pendingInvitations: countPendingInvitations(),
    },
  };
};

const getFacilityOperations = ({ query: { date }, params: [id] }) => {
  const facility = findFacility(id);
  if (getStatus(facility) !== FACILITY_STATUS.ACTIVE) {
    throw new MockApiError(409, 'Operations are available once the facility is active');
  }
  const { isScheduled, units, coverage } = getFacilityCoverage(facility, date);
  const { getDay, toClientSlot } = createSchedule(facility);
  const slots = getDay(date);

  return {
    data: {
      date,
      facility: toFacility(facility),
      workload: { ...getWorkload(facility), draftShifts: getDrafts(facility).length },
      isScheduled,
      units,
      coverage,
      unfilled: slots.filter(({ staffId, isDraft }) => !staffId || isDraft).map(toClientSlot),
      callOuts: slots.filter(({ callOut }) => callOut).map(toClientSlot),
    },
  };
};

const ID = ':id';

const accountRoutes = [
  { method: 'POST', path: API_ROUTES.AUTH.LOGIN, handler: login, isPublic: true },
  { method: 'POST', path: API_ROUTES.AUTH.FORGOT_PASSWORD, handler: forgotPassword, isPublic: true },
  { method: 'POST', path: API_ROUTES.AUTH.VERIFY_CODE, handler: verifyCode, isPublic: true },
  { method: 'POST', path: API_ROUTES.AUTH.RESET_PASSWORD, handler: resetPassword, isPublic: true },
  { isPersonal: true, method: 'GET', path: API_ROUTES.AUTH.PROFILE, handler: ({ session }) => ({ data: toBasicInfo(session.user) }) },
  { isPersonal: true, method: 'PATCH', path: API_ROUTES.AUTH.PROFILE, handler: ({ body: { name, phone }, session }) => saveProfile(session, { name, phone }) },
  { isPersonal: true, method: 'POST', path: API_ROUTES.AUTH.PROFILE_PHOTO, handler: async ({ body, session }) => saveProfile(session, { photoURL: await readAsDataUrl(body.get('photo')) }) },
  { isPersonal: true, method: 'DELETE', path: API_ROUTES.AUTH.PROFILE_PHOTO, handler: ({ session }) => saveProfile(session, { photoURL: '' }) },
  { isPersonal: true, method: 'POST', path: API_ROUTES.AUTH.CHANGE_PASSWORD, handler: changePassword },
];

const superAdminRoutes = [
  { method: 'GET', path: ROUTES.DASHBOARD, handler: getDashboard },
  { method: 'GET', path: ROUTES.FACILITIES, handler: ({ query }) => listResponse(db.facilities.map(toFacility), query, ['name', 'address']) },
  { method: 'POST', path: ROUTES.FACILITIES, handler: createFacility },
  { method: 'GET', path: ROUTES.FACILITY_STATS, handler: getStats },
  { method: 'GET', path: ROUTES.FACILITY_BY_ID(ID), handler: ({ params: [id] }) => ({ data: toFacility(findFacility(id)) }) },
  { method: 'PUT', path: ROUTES.FACILITY_BY_ID(ID), handler: updateFacility },
  { method: 'PATCH', path: ROUTES.FACILITY_STATUS(ID), handler: updateFacilityStatus },
  { method: 'POST', path: ROUTES.FACILITY_PEEK(ID), handler: peekFacility },
  { method: 'GET', path: ROUTES.PLACES, handler: ({ query: { keyword = '' } }) => ({ data: searchPlaces(keyword) }) },
  { method: 'GET', path: ROUTES.INVITATIONS, handler: ({ query }) => listResponse(getInvitations(), query, ['name', 'email', 'facilityName']) },
  { method: 'POST', path: ROUTES.INVITATION_RESEND(ID), handler: resendInvitation },
  { method: 'GET', path: ROUTES.OPERATIONS, handler: getOperations },
  { method: 'GET', path: ROUTES.OPERATIONS_BY_FACILITY(ID), handler: getFacilityOperations },
  { method: 'GET', path: ROUTES.ACTIVITY, handler: ({ query }) => listResponse(db.activity, query, ['message', 'facilityName', 'actor']) },
];

export const mockRoutes = [
  ...accountRoutes,
  ...superAdminRoutes.map((route) => ({ ...route, roles: [ROLES.SUPER_ADMIN] })),
  ...facilityAdminRoutes.map((route) => ({ roles: [ROLES.FACILITY_ADMIN], ...route })),
];

export const runMockHandler = async (route, request) => {
  const response = structuredClone(await route.handler(request));
  if (route.method !== 'GET') saveDb();
  return response;
};
