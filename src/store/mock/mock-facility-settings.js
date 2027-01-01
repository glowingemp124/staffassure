import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';
import { pluralize, getFloorLabel, isSameFloorName, getUnitCareTypes } from 'src/utils/facility';

import { ROLES } from 'src/constants/roles';
import { HOURS_PER_DAY, CARE_TYPE_LABELS, INVITATION_STATUS } from 'src/constants/facility';

import { API_ROUTES } from '../apiRoutes';
import { MockApiError } from './mock-error';
import { logActivity, getLateWindow } from './mock-facility-helpers';
import { addFloor, updateFloor, removeFloor, isFloorInUse } from './mock-floors';

const ROUTES = API_ROUTES.FACILITY_ADMIN;

const findAccount = ({ accounts }, role) => accounts.find((account) => account.role === role) ?? null;

const getSettings = ({ session: { facility } }) => {
  const { _id, name, careType, address, location, phone, email, staffing, floors, permissions } = facility;
  return {
    data: {
      facility: { _id, name, careType, address, location, phone, email, floors, staffing: { ...staffing, lateWindowMinutes: getLateWindow(facility) } },
      director: findAccount(facility, ROLES.FACILITY_DIRECTOR),
      supervisor: findAccount(facility, ROLES.FACILITY_SUPERVISOR),
      permissions,
    },
  };
};

const toFloorFields = ({ name, medTechs, cnas }) => ({ name, medTechs, cnas });

const assertValidFloor = ({ careType: facilityCareType, floors }, { careType, name, medTechs, cnas }, ignoredId) => {
  if (!getUnitCareTypes(facilityCareType).includes(careType)) throw new MockApiError(400, 'This facility doesn’t offer that care type');
  if (medTechs + cnas === 0) throw new MockApiError(400, 'Add at least one staff position');
  if (floors.some((floor) => floor.id !== ignoredId && floor.careType === careType && isSameFloorName(floor.name, name))) {
    throw new MockApiError(409, 'This name already exists in this unit');
  }
};

const findFloor = ({ floors }, id) => {
  const floor = floors.find((item) => item.id === id);
  if (!floor) throw new MockApiError(404, 'Floor not found');
  return floor;
};

const createFloor = ({ body, session }) => {
  assertValidFloor(session.facility, body);
  const floor = { id: uuidv4(), careType: body.careType, ...toFloorFields(body) };
  addFloor(session.facility, floor);
  logActivity(session, `Added ${getFloorLabel(floor)}`);
  return { data: floor };
};

const editFloor = ({ params: [id], body, session }) => {
  const { careType } = findFloor(session.facility, id);
  assertValidFloor(session.facility, { ...body, careType }, id);
  updateFloor(session.facility, id, toFloorFields(body));
  const floor = findFloor(session.facility, id);
  logActivity(session, `Updated ${getFloorLabel(floor)}`);
  return { data: floor };
};

const deleteFloor = ({ params: [id], session }) => {
  const { facility } = session;
  const floor = findFloor(facility, id);
  if (isFloorInUse(facility, id)) throw new MockApiError(409, 'This floor has assignments or records, so it can’t be deleted');
  if (facility.staff.some(({ homeUnitId }) => homeUnitId === id)) throw new MockApiError(409, 'Move the employees who call this floor home first');
  if (facility.floors.filter(({ careType }) => careType === floor.careType).length === 1) {
    throw new MockApiError(409, `Add another ${CARE_TYPE_LABELS[floor.careType]} floor first`);
  }
  removeFloor(facility, id);
  logActivity(session, `Deleted ${getFloorLabel(floor)}`);
  return { message: 'Floor deleted' };
};

const updateShifts = ({ body: { dayShiftStart, shiftLengths }, session }) => {
  if (shiftLengths.reduce((sum, hours) => sum + hours, 0) !== HOURS_PER_DAY) throw new MockApiError(400, `The three shifts must total ${HOURS_PER_DAY} hours`);
  session.facility.staffing = { ...session.facility.staffing, dayShiftStart, shiftLengths };
  logActivity(session, `Changed shift lengths to ${shiftLengths.join(', ')} hours`);
  return { data: session.facility.staffing };
};

const updateLateWindow = ({ body: { lateWindowMinutes }, session }) => {
  session.facility.staffing = { ...session.facility.staffing, lateWindowMinutes };
  logActivity(session, `Set the late window to ${pluralize(lateWindowMinutes, 'minute')}`);
  return { data: session.facility.staffing };
};

const updateTimeOff = ({ body: { ptoCountsTowardLimit, prnEligibleForPto }, session }) => {
  session.facility.staffing = { ...session.facility.staffing, ptoCountsTowardLimit, prnEligibleForPto };
  logActivity(session, 'Updated the time off rules');
  return { data: session.facility.staffing };
};

const updatePermissions = ({ body: { callOuts, decisions }, session }) => {
  session.facility.permissions = { callOuts, decisions };
  logActivity(session, 'Updated the supervisor’s permissions');
  return { data: session.facility.permissions };
};

const inviteDirector = ({ body: { name, email }, session }) => {
  const { facility } = session;
  if (findAccount(facility, ROLES.FACILITY_DIRECTOR)) throw new MockApiError(409, 'This facility already has a director');
  if (facility.accounts.some((account) => account.email === email)) {
    const message = 'Use a different email for each account';
    throw new MockApiError(409, message, { email: message });
  }
  const director = {
    _id: uuidv4(),
    role: ROLES.FACILITY_DIRECTOR,
    name,
    email,
    status: INVITATION_STATUS.PENDING,
    lastSentAt: dayjs().toISOString(),
    resendCount: 0,
  };
  facility.accounts.push(director);
  logActivity(session, `Invited ${name} as Facility Director`);
  return { data: director };
};

const resendDirector = ({ session }) => {
  const director = findAccount(session.facility, ROLES.FACILITY_DIRECTOR);
  if (director?.status !== INVITATION_STATUS.PENDING) throw new MockApiError(409, 'Only pending invitations can be resent');
  Object.assign(director, { lastSentAt: dayjs().toISOString(), resendCount: director.resendCount + 1 });
  logActivity(session, `Resent the director invitation to ${director.email}`);
  return { data: director };
};

const ID = ':id';

export const facilitySettingsRoutes = [
  { method: 'GET', path: ROUTES.SETTINGS, handler: getSettings },
  { method: 'POST', path: ROUTES.SETTINGS_FLOORS, handler: createFloor },
  { method: 'PUT', path: ROUTES.SETTINGS_FLOOR(ID), handler: editFloor },
  { method: 'DELETE', path: ROUTES.SETTINGS_FLOOR(ID), handler: deleteFloor },
  { method: 'PUT', path: ROUTES.SETTINGS_SHIFTS, handler: updateShifts },
  { method: 'PUT', path: ROUTES.SETTINGS_LATE_WINDOW, handler: updateLateWindow },
  { method: 'PUT', path: ROUTES.SETTINGS_TIME_OFF, handler: updateTimeOff },
  { method: 'PUT', path: ROUTES.SETTINGS_PERMISSIONS, handler: updatePermissions },
  { method: 'POST', path: ROUTES.SETTINGS_DIRECTOR, handler: inviteDirector },
  { method: 'POST', path: ROUTES.SETTINGS_DIRECTOR_RESEND, handler: resendDirector },
];
