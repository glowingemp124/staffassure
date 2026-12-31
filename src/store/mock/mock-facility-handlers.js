import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';
import { pluralize } from 'src/utils/facility';
import { getQualification } from 'src/utils/workforce';

import { SHIFTS } from 'src/constants/facility';
import { ROLES, FACILITY_ROLES } from 'src/constants/roles';
import { STAFF_ROLES, SLOT_STATUS, ALERT_STATUS, REQUEST_TYPES, REQUEST_STATUS, COVERAGE_STATUS, TIMESHEET_STATUS, REQUEST_TYPE_LABELS } from 'src/constants/workforce';

import { API_ROUTES } from '../apiRoutes';
import { listResponse } from './mock-list';
import { MockApiError } from './mock-error';
import { getWorkload, createRequest, getNextEmployeeId } from './mock-workforce';
import { getShiftBoard, getPeriodReport } from './mock-dashboard';
import { sumCoverage, isWithinSchedule, getFacilityCoverage } from './mock-coverage';
import { facilityToolRoutes } from './mock-facility-tools';
import { closeAlerts, notifyStaff } from './mock-alerts';
import { facilitySettingsRoutes } from './mock-facility-settings';
import { addDays, getToday, getDrafts, getWeekDays, getWeekStart, setAssignment, createSchedule } from './mock-schedule';
import {
  toStaff,
  findById,
  getIssue,
  nextDays,
  toRequest,
  toTimesheet,
  logActivity,
  fillPosition,
  describeShift,
  findEditableSlot,
  getCredentialsDue,
} from './mock-facility-helpers';

const ROUTES = API_ROUTES.FACILITY_ADMIN;

const OPEN_SHIFT_DAYS = 7;
const UPCOMING_SHIFT_DAYS = 14;

const { PENDING, APPROVED, DECLINED, FINALIZED } = REQUEST_STATUS;

const getScheduleDays = ({ staffing }) => {
  const end = addDays(getWeekStart(getToday()), staffing.payPeriodDays * 2);
  return nextDays(dayjs(end).diff(getToday(), 'day'));
};

const NO_ACCESS = 'You don’t have access to this';

const isPermitted = ({ role, facility }, permission) => role === ROLES.FACILITY_ADMIN || (role === ROLES.FACILITY_SUPERVISOR && facility.permissions[permission]);

const assertRequestAccess = (session, type) => {
  const isAllowed = type === REQUEST_TYPES.OVERTIME ? session.role !== ROLES.FACILITY_SUPERVISOR : isPermitted(session, 'decisions');
  if (!isAllowed) throw new MockApiError(403, NO_ACCESS);
};

const getTaskCounts = (facility) => ({
  permissions: facility.permissions,
  ...getWorkload(facility),
  credentialsDue: getCredentialsDue(facility).length,
  openPositions: getScheduleDays(facility)
    .flatMap(createSchedule(facility).getDay)
    .filter(({ staffId }) => !staffId).length,
});

const getDashboard = ({ query: { date, period }, session }) => {
  const { role, facility } = session;
  const schedule = createSchedule(facility);
  const { coverage, units } = getFacilityCoverage(facility, date);
  const openShifts = nextDays(OPEN_SHIFT_DAYS)
    .flatMap(schedule.getDay)
    .filter(({ staffId }) => !staffId);

  return {
    data: {
      date,
      facility: { _id: facility._id, name: facility.name },
      today: { ...coverage, units: units.map(({ id, name, shifts }) => ({ id, name, ...sumCoverage(shifts) })) },
      shiftBoard: getShiftBoard([facility]),
      period: getPeriodReport([facility], [facility], { date, period }),
      workload: {
        ...getTaskCounts(facility),
        draftShifts: getDrafts(facility).length,
        overtimeToPublish: facility.requests.filter(({ type, status }) => type === REQUEST_TYPES.OVERTIME && status === APPROVED).length,
      },
      openShifts: { total: openShifts.length, items: openShifts.slice(0, 5).map(schedule.toClientSlot) },
      pendingRequests: (isPermitted(session, 'decisions') ? facility.requests : [])
        .filter(({ type, status }) => status === PENDING && type !== REQUEST_TYPES.OVERTIME)
        .slice(0, 5)
        .map(toRequest(facility, schedule)),
      overtimeRequests: (role === ROLES.FACILITY_SUPERVISOR ? [] : facility.requests)
        .filter(({ type, status }) => type === REQUEST_TYPES.OVERTIME && [PENDING, APPROVED].includes(status))
        .sort((a, b) => Number(b.status === PENDING) - Number(a.status === PENDING))
        .slice(0, 5)
        .map(toRequest(facility, schedule)),
      recentActivity: role === ROLES.FACILITY_ADMIN ? facility.activity.slice(0, 5) : [],
    },
  };
};

const getSchedule = ({ query: { date }, session: { facility } }) => {
  const schedule = createSchedule(facility);
  const weekStart = getWeekStart(date ?? getToday());

  return {
    data: {
      weekStart,
      days: getWeekDays(weekStart).map((day) => ({ date: day, isScheduled: isWithinSchedule(facility, day) })),
      units: schedule.units.map(({ id, name }) => ({ id, name })),
      slots: schedule.getWeek(weekStart).map(schedule.toClientSlot),
      draftCount: getDrafts(facility).length,
    },
  };
};

const getCover = ({ params: [id], session: { facility } }) => {
  const schedule = createSchedule(facility);
  const slot = schedule.getSlot(id);
  if (!slot) throw new MockApiError(404, 'Shift not found');

  const people = facility.staff
    .filter(({ _id, role }) => role === slot.role && _id !== slot.staffId)
    .map((person) => {
      const weekHours = schedule.getWeekHours(person._id, slot.date);
      return {
        _id: person._id,
        name: person.name,
        employmentType: person.employmentType,
        weekHours,
        nextWeekHours: weekHours + facility.staffing.shiftLengths[slot.shift],
        prefersShift: person.preferredShifts.includes(slot.shift),
        isOvertime: schedule.exceedsLimit(person._id, slot),
        blockReason: schedule.getBlockReason(person, slot),
      };
    });

  return {
    data: {
      eligible: people.filter(({ blockReason }) => !blockReason).sort((a, b) => a.weekHours - b.weekHours),
      unavailable: people.filter(({ blockReason }) => blockReason),
    },
  };
};

const assignShift = ({ params: [id], body: { staffId, reason = '' }, session }) => {
  const { facility } = session;
  const schedule = createSchedule(facility);
  const slot = findEditableSlot(schedule, id);
  const person = findById(facility.staff, staffId, 'Employee');

  if (slot.staffId && session.role !== ROLES.FACILITY_ADMIN) throw new MockApiError(403, 'Only the Facility Admin can change an assigned shift');
  if (schedule.getOvertime(id)) throw new MockApiError(409, 'This position is waiting on an overtime decision');
  const blockReason = schedule.getBlockReason(person, slot);
  if (blockReason) throw new MockApiError(409, `${person.name} can’t take this shift: ${blockReason.toLowerCase()}`);

  if (schedule.exceedsLimit(staffId, slot)) {
    if (slot.staffId) throw new MockApiError(409, 'Remove the current assignment before proposing overtime');
    if (!reason.trim()) throw new MockApiError(400, 'Add a reason for the overtime');
    facility.requests.unshift(createRequest(REQUEST_TYPES.OVERTIME, id, staffId, { reason: reason.trim() }));
    logActivity(session, `Sent overtime for ${person.name} to the director, ${describeShift(slot)}`);
    return { data: { isOvertime: true } };
  }

  const hasVolunteered = facility.alerts.some((alert) => alert.slotId === id && alert.staffId === staffId && !alert.isClosed && alert.status === ALERT_STATUS.VOLUNTEERED);
  fillPosition(facility, slot, { staffId, isDraft: true, isWaiting: !hasVolunteered });
  logActivity(session, `Drafted ${person.name}, ${describeShift(slot)}`);
  return { data: { isOvertime: false } };
};

const removeAssignment = ({ params: [id], session }) => {
  const schedule = createSchedule(session.facility);
  const slot = findEditableSlot(schedule, id);
  if (!slot.staffId) throw new MockApiError(409, 'This position is already open');
  setAssignment(session.facility, slot, { staffId: null, isDraft: false });
  logActivity(session, `Removed ${schedule.getStaff(slot.staffId).name}, ${describeShift(slot)}`);
  return { message: 'Assignment removed' };
};

const recordCallOut = ({ params: [id], body: { reason }, session }) => {
  if (!isPermitted(session, 'callOuts')) throw new MockApiError(403, NO_ACCESS);
  if (!reason.trim()) throw new MockApiError(400, 'Add a reason for the call-out');
  const schedule = createSchedule(session.facility);
  const slot = findEditableSlot(schedule, id);
  if (!slot.staffId || slot.isDraft) throw new MockApiError(409, 'Only published shifts can have a call-out');
  closeAlerts(session.facility, id);
  setAssignment(session.facility, slot, { staffId: null, isDraft: false, callOut: { staffId: slot.staffId, reason: reason.trim() } });
  const notified = notifyStaff(session.facility, id);
  logActivity(session, `Recorded a call-out for ${schedule.getStaff(slot.staffId).name}, ${describeShift(slot)}`);
  return { data: { notified } };
};

const COVERAGE_BY_SLOT = {
  [SLOT_STATUS.OPEN]: COVERAGE_STATUS.OPEN,
  [SLOT_STATUS.CALL_OUT]: COVERAGE_STATUS.CALL_OUT,
  [SLOT_STATUS.OVERTIME]: COVERAGE_STATUS.OVERTIME,
};

const getCoverageStatus = ({ status, isWaiting }) => (isWaiting ? COVERAGE_STATUS.WAITING : COVERAGE_BY_SLOT[status] ?? COVERAGE_STATUS.COVERED);

const getCoverage = ({ query, session: { facility } }) => {
  const schedule = createSchedule(facility);
  const positions = getScheduleDays(facility)
    .flatMap(schedule.getDay)
    .filter((slot) => !slot.staffId || slot.callOut || schedule.isWaiting(slot))
    .filter(({ unitId, shift }) => (!query.unitId || unitId === query.unitId) && (!query.shift || SHIFTS[shift] === query.shift))
    .map((position) => {
      const slot = schedule.toClientSlot(position);
      return { _id: slot.id, slot, status: getCoverageStatus(slot), place: `${slot.shift.unitName} ${slot.shift.label}`, calledOut: slot.callOut?.name ?? '', coverName: slot.staff?.name ?? '' };
    });
  return listResponse(positions, query, ['place', 'calledOut', 'coverName']);
};

const getDailyCoverage = ({ query: { date }, session: { facility } }) => {
  const { coverage, isScheduled, units } = getFacilityCoverage(facility, date);
  const { windows, getDay, toClientSlot } = createSchedule(facility);
  return {
    data: {
      isScheduled,
      totals: coverage,
      shifts: windows.map(({ name, label }, index) => ({ name, time: label, ...sumCoverage(units.map(({ shifts }) => shifts[index])) })),
      units: units.map(({ id, name, shifts }) => ({ id, name, shifts })),
      gaps: (isScheduled ? getDay(date) : []).filter(({ staffId, callOut }) => !staffId || callOut).map(toClientSlot),
    },
  };
};

/** Fills open positions in the next pay period with whoever worked them in this one. */
const copyPeriod = ({ session }) => {
  const { facility } = session;
  const { payPeriodDays } = facility.staffing;
  const start = getWeekStart(getToday());
  let count = 0;

  Array.from({ length: payPeriodDays }, (_, index) => addDays(start, index)).forEach((date) => {
    createSchedule(facility)
      .getDay(date)
      .filter(({ staffId, isDraft }) => staffId && !isDraft)
      .forEach((source) => {
        const schedule = createSchedule(facility);
        const target = schedule.getSlot(source.id.replace(date, addDays(date, payPeriodDays)));
        if (!target || target.staffId || target.callOut || schedule.getOvertime(target.id)) return;
        if (schedule.getBlockReason(schedule.getStaff(source.staffId), target) || schedule.exceedsLimit(source.staffId, target)) return;
        fillPosition(facility, target, { staffId: source.staffId, isDraft: true, isWaiting: true });
        count += 1;
      });
  });

  if (count) logActivity(session, `Copied ${pluralize(count, 'assignment')} to the next pay period`);
  return { data: { count } };
};

const publishSchedule = ({ session }) => {
  const drafts = getDrafts(session.facility);
  if (!drafts.length) throw new MockApiError(409, 'There are no drafts to publish');
  drafts.forEach((assignment) => Object.assign(assignment, { isDraft: false }));
  logActivity(session, `Published ${pluralize(drafts.length, 'shift')}`);
  return { data: { count: drafts.length } };
};

const getRequests = ({ query, session }) => {
  const { facility } = session;
  assertRequestAccess(session, query.type);
  const requests = facility.requests.filter(({ type }) => (query.type ? type === query.type : type !== REQUEST_TYPES.OVERTIME)).map(toRequest(facility, createSchedule(facility)));
  return listResponse(requests, query, ['staffName', 'partnerName']);
};

const applyApproval = (facility, schedule, { type, staffId, slotId, otherSlotId, partnerId }) => {
  const slot = schedule.getSlot(slotId);

  if (type === REQUEST_TYPES.OVERTIME) return;

  if (type === REQUEST_TYPES.PICKUP) {
    fillPosition(facility, slot, { staffId, isDraft: true });
  } else if (type === REQUEST_TYPES.PTO) {
    setAssignment(facility, slot, { staffId: null, isDraft: false });
    notifyStaff(facility, slotId);
  } else {
    setAssignment(facility, slot, { staffId: partnerId, isDraft: true });
    setAssignment(facility, schedule.getSlot(otherSlotId), { staffId, isDraft: true });
  }
};

const decideRequest = ({ params: [id], body: { isApproved, note = '' }, session }) => {
  const { facility } = session;
  const request = findById(facility.requests, id, 'Request');
  assertRequestAccess(session, request.type);
  if (request.type === REQUEST_TYPES.OVERTIME && session.role !== ROLES.FACILITY_DIRECTOR) throw new MockApiError(403, 'Only the Facility Director can decide overtime');
  if (request.status !== PENDING) throw new MockApiError(409, 'This request has already been decided');

  const schedule = createSchedule(facility);
  const issue = isApproved && getIssue(facility, schedule, request);
  if (issue) throw new MockApiError(409, issue);

  Object.assign(request, { status: isApproved ? APPROVED : DECLINED, note: note.trim() });
  if (isApproved) applyApproval(facility, schedule, request);
  logActivity(session, `${isApproved ? 'Approved' : 'Declined'} ${REQUEST_TYPE_LABELS[request.type].toLowerCase()} for ${schedule.getStaff(request.staffId).name}`);
  return { data: { status: request.status } };
};

const finalizeOvertime = ({ params: [id], session }) => {
  const { facility } = session;
  const request = findById(facility.requests, id, 'Request');
  if (request.type !== REQUEST_TYPES.OVERTIME || request.status !== APPROVED) throw new MockApiError(409, 'Only approved overtime can be published');

  const schedule = createSchedule(facility);
  const issue = getIssue(facility, schedule, request);
  if (issue) throw new MockApiError(409, issue);

  fillPosition(facility, schedule.getSlot(request.slotId), { staffId: request.staffId, isDraft: false, isWaiting: true });
  request.status = FINALIZED;
  logActivity(session, `Published overtime for ${schedule.getStaff(request.staffId).name}`);
  return { data: { status: request.status } };
};

/** Contact and credential details stay with the Facility Admin. */
const toVisibleStaff = ({ role }, person) => {
  if (role === ROLES.FACILITY_ADMIN) return person;
  const { email, phone, credentialNumber, credentialExpiry, inBackupPool, status, ...visible } = person;
  return visible;
};

const getStaffList = ({ query, session }) => {
  const { role: userRole, facility } = session;
  const staff = facility.staff
    .filter(({ role, employmentType }) => (!query.role || role === query.role) && (!query.employmentType || employmentType === query.employmentType))
    .map(toStaff(createSchedule(facility)))
    .sort((a, b) => a.name.localeCompare(b.name));
  const response = listResponse(staff, query, userRole === ROLES.FACILITY_ADMIN ? ['name', 'email', 'employeeId'] : ['name', 'employeeId']);
  return { ...response, data: response.data.map((person) => toVisibleStaff(session, person)) };
};

const getStaffMember = ({ params: [id], session }) => {
  const { facility } = session;
  const schedule = createSchedule(facility);
  const person = findById(facility.staff, id, 'Employee');
  const upcomingShifts = nextDays(UPCOMING_SHIFT_DAYS)
    .flatMap(schedule.getDay)
    .filter(({ staffId }) => staffId === id)
    .map(schedule.toClientSlot);

  return { data: { ...toVisibleStaff(session, toStaff(schedule)(person)), overtimeThreshold: facility.staffing.overtimeThreshold, upcomingShifts } };
};

const toStaffFields = ({
  name,
  email,
  phone,
  role,
  customQualification,
  employmentType,
  contractedHours,
  workingDays,
  preferredShifts,
  homeUnitId,
  canFloat,
  credentialNumber,
  credentialExpiry,
  inBackupPool,
}) => ({
  name,
  email,
  phone,
  role,
  customQualification: role === STAFF_ROLES.OTHER ? customQualification : '',
  employmentType,
  contractedHours,
  workingDays,
  preferredShifts,
  homeUnitId,
  canFloat,
  credentialNumber,
  credentialExpiry,
  inBackupPool,
});

const assertUniqueEmail = (facility, email, ignoredId) => {
  if (facility.staff.some((person) => person._id !== ignoredId && person.email === email)) {
    const message = 'Another employee already uses this email';
    throw new MockApiError(409, message, { email: message });
  }
};

const assertUniqueEmployeeId = (facility, employeeId, ignoredId) => {
  if (facility.staff.some((person) => person._id !== ignoredId && person.employeeId.toLowerCase() === employeeId.toLowerCase())) {
    const message = 'Another employee already uses this ID';
    throw new MockApiError(409, message, { employeeId: message });
  }
};

const createStaffMember = ({ body, session }) => {
  const { facility } = session;
  const employeeId = body.employeeId || getNextEmployeeId(facility.staff);
  assertUniqueEmail(facility, body.email);
  assertUniqueEmployeeId(facility, employeeId);
  const now = dayjs().toISOString();
  const invitation = body.isInvite ? { isInvited: true, lastSentAt: now, resendCount: 0 } : {};
  const person = { _id: uuidv4(), employeeId, ...toStaffFields(body), ...invitation, createdAt: now };
  facility.staff.push(person);
  logActivity(session, `${body.isInvite ? 'Invited' : 'Added'} ${person.name} as ${getQualification(person)}`);
  return { data: person };
};

const updateStaffMember = ({ params: [id], body, session }) => {
  const { facility } = session;
  const person = findById(facility.staff, id, 'Employee');
  const employeeId = body.employeeId || person.employeeId;
  assertUniqueEmail(facility, body.email, id);
  assertUniqueEmployeeId(facility, employeeId, id);

  const schedule = createSchedule(facility);
  const updated = { ...person, employeeId, ...toStaffFields(body) };
  const conflict = nextDays(facility.staffing.payPeriodDays * 2)
    .flatMap(schedule.getDay)
    .find((slot) => slot.staffId === id && schedule.getBlockReason(updated, slot, [slot.id]) && !schedule.getBlockReason(person, slot, [slot.id]));
  if (conflict) throw new MockApiError(409, `This change conflicts with an assigned shift (${describeShift(conflict)}). Reassign it first.`);

  Object.assign(person, updated);
  logActivity(session, `Updated ${person.name}`);
  return { data: person };
};

const getTimesheets = ({ query, session: { facility } }) =>
  listResponse(facility.timesheets.map(toTimesheet(createSchedule(facility))), query, ['staffName', 'exception']);

const getApprovedTimesheets = ({ session: { facility } }) => ({
  data: facility.timesheets.filter(({ status }) => status === TIMESHEET_STATUS.APPROVED).map(toTimesheet(createSchedule(facility))),
});

const approveTimesheet = ({ params: [id], body: { workedHours, note }, session }) => {
  const { facility } = session;
  const record = findById(facility.timesheets, id, 'Timesheet');
  if (record.status === TIMESHEET_STATUS.APPROVED) throw new MockApiError(409, 'These hours are already approved');
  Object.assign(record, { workedHours, note, status: TIMESHEET_STATUS.APPROVED });
  logActivity(session, `Approved ${workedHours} hours for ${findById(facility.staff, record.staffId, 'Employee').name}`);
  return { data: record };
};

const ID = ':id';

const EVERYONE = { roles: FACILITY_ROLES };
const LEADERS = { roles: [ROLES.FACILITY_ADMIN, ROLES.FACILITY_DIRECTOR] };

export const facilityAdminRoutes = [
  { ...EVERYONE, method: 'GET', path: ROUTES.DASHBOARD, handler: getDashboard },
  { ...EVERYONE, method: 'GET', path: ROUTES.SCHEDULE, handler: getSchedule },
  { method: 'POST', path: ROUTES.SCHEDULE_PUBLISH, handler: publishSchedule },
  { method: 'POST', path: ROUTES.SCHEDULE_COPY, handler: copyPeriod },
  { ...EVERYONE, method: 'GET', path: ROUTES.COVERAGE, handler: getCoverage },
  { ...EVERYONE, method: 'GET', path: ROUTES.COVERAGE_DAILY, handler: getDailyCoverage },
  { ...EVERYONE, method: 'GET', path: ROUTES.TASK_COUNTS, handler: ({ session: { facility } }) => ({ data: getTaskCounts(facility) }) },
  ...facilityToolRoutes,
  ...facilitySettingsRoutes,
  { ...EVERYONE, method: 'GET', path: ROUTES.SHIFT_COVER(ID), handler: getCover },
  { ...EVERYONE, method: 'PUT', path: ROUTES.SHIFT_ASSIGNMENT(ID), handler: assignShift },
  { method: 'DELETE', path: ROUTES.SHIFT_ASSIGNMENT(ID), handler: removeAssignment },
  { ...EVERYONE, method: 'POST', path: ROUTES.SHIFT_CALL_OUT(ID), handler: recordCallOut },
  { ...EVERYONE, method: 'GET', path: ROUTES.REQUESTS, handler: getRequests },
  { ...EVERYONE, method: 'POST', path: ROUTES.REQUEST_DECISION(ID), handler: decideRequest },
  { method: 'POST', path: ROUTES.REQUEST_FINALIZE(ID), handler: finalizeOvertime },
  { ...EVERYONE, method: 'GET', path: ROUTES.UNITS, handler: ({ session: { facility } }) => ({ data: createSchedule(facility).units.map(({ id, name }) => ({ id, name })) }) },
  { ...LEADERS, method: 'GET', path: ROUTES.STAFF, handler: getStaffList },
  { method: 'POST', path: ROUTES.STAFF, handler: createStaffMember },
  { ...LEADERS, method: 'GET', path: ROUTES.STAFF_BY_ID(ID), handler: getStaffMember },
  { method: 'PUT', path: ROUTES.STAFF_BY_ID(ID), handler: updateStaffMember },
  { method: 'GET', path: ROUTES.TIMESHEETS, handler: getTimesheets },
  { method: 'GET', path: ROUTES.TIMESHEETS_APPROVED, handler: getApprovedTimesheets },
  { method: 'POST', path: ROUTES.TIMESHEET_APPROVAL(ID), handler: approveTimesheet },
  { method: 'GET', path: ROUTES.ACTIVITY, handler: ({ query, session: { facility } }) => listResponse(facility.activity, query, ['message', 'actor']) },
];
