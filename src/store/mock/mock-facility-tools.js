import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { SHIFTS } from 'src/constants/facility';
import { ALERT_STATUS, AVAILABILITY, ACCESS_STATUS, REQUEST_TYPES, REQUEST_STATUS, TIMESHEET_STATUS } from 'src/constants/workforce';

import { API_ROUTES } from '../apiRoutes';
import { listResponse } from './mock-list';
import { MockApiError } from './mock-error';
import { createRequest } from './mock-workforce';
import { notifyStaff, getActiveAlerts } from './mock-alerts';
import { addDays, getToday, worksOn, getWeekStart, getShiftStart, setAssignment, createSchedule, getAvailabilityKey } from './mock-schedule';
import { toStaff, findById, getIssue, toRequest, toTimesheet, logActivity, describeShift, getLateWindow, findEditableSlot, getCredentialsDue } from './mock-facility-helpers';

const ROUTES = API_ROUTES.FACILITY_ADMIN;
const ID = ':id';

const APP_PAST_DAYS = 2;
const APP_UPCOMING_DAYS = 14;

const findPerson = ({ facility }, id) => findById(facility.staff, id, 'Employee');

const toAlert = (schedule) => (alert) => {
  const person = alert.staffId && schedule.getStaff(alert.staffId);
  const slot = schedule.getSlot(alert.slotId);
  return {
    ...alert,
    staffName: person?.name ?? null,
    shift: schedule.toShift(slot),
    isAvailable: !!person && !schedule.getBlockReason(person, slot),
  };
};

const getAlerts = ({ session: { facility } }) => {
  const schedule = createSchedule(facility);
  const alerts = getActiveAlerts(facility, schedule);
  const slotIds = [...new Set(alerts.map(({ slotId }) => slotId))].sort();

  return {
    data: slotIds.map((slotId) => ({
      slot: schedule.toClientSlot(schedule.getSlot(slotId)),
      alerts: alerts.filter((alert) => alert.slotId === slotId).map(toAlert(schedule)),
    })),
  };
};

const notifyMore = ({ params: [id], session }) => {
  const schedule = createSchedule(session.facility);
  const slot = findEditableSlot(schedule, id);
  if (slot.staffId) throw new MockApiError(409, 'This position is already filled');
  const count = notifyStaff(session.facility, id, { isGeneral: true });
  if (count) logActivity(session, `Notified ${count} more qualified staff, ${describeShift(slot)}`);
  return { data: { count } };
};

const replyToAlert = ({ params: [id], body: { isVolunteering }, session: { facility } }) => {
  const alert = findById(getActiveAlerts(facility), id, 'Alert');
  const person = findById(facility.staff, alert.staffId, 'Employee');
  alert.status = isVolunteering ? ALERT_STATUS.VOLUNTEERED : ALERT_STATUS.PASSED;

  const isWaiting = facility.alerts.some(
    ({ slotId, isClosed, status }) => slotId === alert.slotId && !isClosed && [ALERT_STATUS.NOTIFIED, ALERT_STATUS.VOLUNTEERED].includes(status)
  );
  if (!isWaiting) notifyStaff(facility, alert.slotId, { isGeneral: true });

  logActivity({ facility, user: person }, isVolunteering ? 'Volunteered to cover a shift' : 'Passed on a backup alert');
  return { data: { status: alert.status } };
};

const getOnboarding = ({ query, session: { facility } }) => {
  const staff = facility.staff
    .map((person) => ({ ...person, status: person.isInvited ? ACCESS_STATUS.INVITED : ACCESS_STATUS.ACTIVE }))
    .sort((a, b) => a.status.localeCompare(b.status) * -1 || a.name.localeCompare(b.name));
  return listResponse(staff, query, ['name', 'email']);
};

const findInvited = (session, id) => {
  const person = findPerson(session, id);
  if (!person.isInvited) throw new MockApiError(409, 'This invitation has already been accepted');
  return person;
};

const resendInvitation = ({ params: [id], session }) => {
  const person = findInvited(session, id);
  Object.assign(person, { lastSentAt: dayjs().toISOString(), resendCount: person.resendCount + 1 });
  logActivity(session, `Resent the invitation to ${person.email}`);
  return { data: person };
};

const acceptInvitation = ({ params: [id], body: { phone }, session }) => {
  const person = findInvited(session, id);
  Object.assign(person, { phone, isInvited: false });
  logActivity({ facility: session.facility, user: person }, 'Accepted their staff invitation');
  return { data: person };
};

const updateBackup = ({ params: [id], body: { inBackupPool }, session }) => {
  const person = findPerson(session, id);
  person.inBackupPool = inBackupPool;
  logActivity(session, inBackupPool ? `Added ${person.name} to the backup pool` : `Removed ${person.name} from the backup pool`);
  return { data: person };
};

const getCredentials = ({ session: { facility } }) => ({
  data: getCredentialsDue(facility)
    .map(toStaff(createSchedule(facility)))
    .map((person) => ({ ...person, daysLeft: dayjs(person.credentialExpiry).diff(getToday(), 'day') }))
    .sort((a, b) => a.daysLeft - b.daysLeft),
});

const updateCredential = ({ params: [id], body: { credentialExpiry }, session }) => {
  const person = findPerson(session, id);
  if (credentialExpiry <= getToday()) {
    const message = 'Enter a date in the future';
    throw new MockApiError(400, message, { credentialExpiry: message });
  }
  person.credentialExpiry = credentialExpiry;
  logActivity(session, `Updated the credential for ${person.name}`);
  return { data: person };
};

const getAvailability = ({ params: [id], session }) => {
  const { facility } = session;
  const person = findPerson(session, id);
  const schedule = createSchedule(facility);
  const start = getWeekStart(getToday());

  const getStatus = (slots, date, shift) => {
    if (slots.some((slot) => slot.staffId === id && slot.shift === shift)) return AVAILABILITY.BOOKED;
    if (schedule.timeOff.some((item) => item.staffId === id && item.date === date && item.shift === shift)) return AVAILABILITY.TIME_OFF;
    if (!worksOn(person, date)) return AVAILABILITY.DAY_OFF;
    return person.unavailable?.includes(getAvailabilityKey(date, shift)) ? AVAILABILITY.OFF : AVAILABILITY.FREE;
  };

  return {
    data: Array.from({ length: facility.staffing.payPeriodDays * 2 }, (_, index) => {
      const date = addDays(start, index);
      const slots = schedule.getDay(date);
      return { date, isPast: date < getToday(), shifts: SHIFTS.map((name, shift) => ({ name, shift, status: getStatus(slots, date, shift) })) };
    }),
  };
};

const updateAvailability = ({ params: [id], body: { date, shift, isAvailable }, session }) => {
  const person = findPerson(session, id);
  const isBooked = createSchedule(session.facility)
    .getDay(date)
    .some((slot) => slot.staffId === id && slot.shift === shift);
  if (date < getToday() || isBooked) throw new MockApiError(409, 'This shift can’t be changed');

  const key = getAvailabilityKey(date, shift);
  const others = (person.unavailable ?? []).filter((item) => item !== key);
  person.unavailable = isAvailable ? others : [...others, key];
  return { data: { isAvailable } };
};

const getEmployeeApp = ({ params: [id], session }) => {
  const { facility } = session;
  const schedule = createSchedule(facility);
  const person = findPerson(session, id);
  const requests = facility.requests.filter(({ staffId, partnerId }) => staffId === id || partnerId === id);

  const shifts = Array.from({ length: APP_PAST_DAYS + APP_UPCOMING_DAYS }, (_, index) => addDays(getToday(), index - APP_PAST_DAYS))
    .flatMap(schedule.getDay)
    .filter(({ staffId, isDraft }) => staffId === id && !isDraft)
    .map((slot) => ({
      id: slot.id,
      shift: schedule.toShift(slot),
      startHour: getShiftStart(facility.staffing, slot.shift) / 60,
      isWaiting: schedule.isWaiting(slot),
      hasRequest: requests.some(({ slotId, status }) => slotId === slot.id && status === REQUEST_STATUS.PENDING),
      canRequestTimeOff: slot.date > getToday() && !getIssue(facility, schedule, { type: REQUEST_TYPES.PTO, staffId: id, slotId: slot.id }),
      canLogTime: slot.date <= getToday() && !facility.timesheets.some(({ staffId, slotId }) => staffId === id && slotId === slot.id),
      isTimeLogged: facility.timesheets.some(({ staffId, slotId }) => staffId === id && slotId === slot.id),
    }));

  return {
    data: {
      person: toStaff(schedule)(person),
      shifts,
      alerts: getActiveAlerts(facility, schedule)
        .filter(({ staffId }) => staffId === id)
        .map(toAlert(schedule)),
      requests: requests.map(toRequest(facility, schedule)),
      timeRecordCount: facility.timesheets.filter(({ staffId }) => staffId === id).length,
    },
  };
};

const replyToShift = ({ params: [id], body: { slotId, isAccepted }, session: { facility } }) => {
  const person = findPerson({ facility }, id);
  const schedule = createSchedule(facility);
  const slot = findEditableSlot(schedule, slotId);
  if (slot.staffId !== id || slot.isDraft || !schedule.isWaiting(slot)) throw new MockApiError(409, 'This shift is no longer waiting for a reply');

  if (isAccepted) {
    setAssignment(facility, slot, { isWaiting: false });
  } else {
    setAssignment(facility, slot, { staffId: null, declinedIds: [...(slot.declinedIds ?? []), id] });
    notifyStaff(facility, slotId);
  }
  logActivity({ facility, user: person }, `${isAccepted ? 'Accepted' : 'Declined'} a shift, ${describeShift(slot)}`);
  return { data: { isAccepted } };
};

const requestTimeOff = ({ params: [id], body: { slotId, reason = '' }, session }) => {
  const { facility } = session;
  const schedule = createSchedule(facility);
  const person = findPerson(session, id);
  const issue = getIssue(facility, schedule, { type: REQUEST_TYPES.PTO, staffId: id, slotId });
  if (issue) throw new MockApiError(409, issue);
  if (facility.requests.some((request) => request.slotId === slotId && request.staffId === id && request.status === REQUEST_STATUS.PENDING)) {
    throw new MockApiError(409, 'There is already a request for this shift');
  }
  facility.requests.unshift(createRequest(REQUEST_TYPES.PTO, slotId, id, { reason: reason.trim() }));
  logActivity({ facility, user: person }, `Requested time off, ${describeShift(schedule.getSlot(slotId))}`);
  return { message: 'Request sent' };
};

const DAY_MINUTES = 24 * 60;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Minutes missed inside the late window are forgiven, so they don't count as a short shift either. */
const getException = ({ lateMinutes, lateWindow, workedMinutes, scheduledMinutes }) => {
  if (lateMinutes > lateWindow) return `${lateMinutes} min late`;
  if (workedMinutes > scheduledMinutes) return `${workedMinutes - scheduledMinutes} min extra`;
  const shortMinutes = scheduledMinutes - workedMinutes;
  return shortMinutes > Math.max(lateMinutes, 0) ? `${shortMinutes} min short` : '';
};

const logTime = ({ params: [id], body: { slotId, clockIn, clockOut, breakMinutes }, session }) => {
  const { facility } = session;
  const person = findPerson(session, id);
  const slot = createSchedule(facility).getSlot(slotId);
  if (slot?.staffId !== id) throw new MockApiError(409, 'This shift is no longer assigned to them');
  if (facility.timesheets.some((record) => record.staffId === id && record.slotId === slotId)) throw new MockApiError(409, 'Hours for this shift were already sent');

  const scheduledHours = facility.staffing.shiftLengths[slot.shift];
  const startMinutes = getShiftStart(facility.staffing, slot.shift);
  const workedMinutes = ((toMinutes(clockOut) - toMinutes(clockIn) + DAY_MINUTES) % DAY_MINUTES) - breakMinutes;
  if (workedMinutes <= 0) throw new MockApiError(400, 'Check both times and the break length');

  const halfDay = DAY_MINUTES / 2;
  const lateMinutes = ((((toMinutes(clockIn) - startMinutes + halfDay) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES) - halfDay;

  facility.timesheets.unshift({
    _id: uuidv4(),
    staffId: id,
    slotId,
    scheduledHours,
    workedHours: Number((workedMinutes / 60).toFixed(2)),
    status: TIMESHEET_STATUS.PENDING,
    exception: getException({ lateMinutes, workedMinutes, lateWindow: getLateWindow(facility), scheduledMinutes: scheduledHours * 60 }),
    clockIn,
    clockOut,
    breakMinutes,
    note: '',
  });
  logActivity({ facility, user: person }, `Submitted hours, ${describeShift(slot)}`);
  return { message: 'Hours sent' };
};

const getAttendance = ({ query: { week }, session: { facility } }) => {
  const records = facility.timesheets.map(toTimesheet(createSchedule(facility))).sort((a, b) => b.shift.date.localeCompare(a.shift.date));
  const inWeek = records.filter(({ shift }) => !week || getWeekStart(shift.date) === week);
  const sum = (getHours) => Number(inWeek.reduce((total, record) => total + getHours(record), 0).toFixed(2));

  return {
    data: {
      weeks: [...new Set(records.map(({ shift }) => getWeekStart(shift.date)))],
      totals: {
        scheduled: sum(({ scheduledHours }) => scheduledHours),
        recorded: sum(({ workedHours }) => workedHours ?? 0),
        approved: sum(({ status, workedHours }) => (status === TIMESHEET_STATUS.APPROVED ? workedHours : 0)),
        exceptions: inWeek.filter(({ exception }) => exception).length,
      },
      records: inWeek,
    },
  };
};

const getStaffOptions = ({ session: { facility } }) => ({
  data: facility.staff.map(({ _id, name, role, customQualification, isInvited = false }) => ({ _id, name, role, customQualification, isInvited })).sort((a, b) => a.name.localeCompare(b.name)),
});

export const facilityToolRoutes = [
  { method: 'GET', path: ROUTES.ALERTS, handler: getAlerts },
  { method: 'POST', path: ROUTES.ALERT_REPLY(ID), handler: replyToAlert },
  { method: 'POST', path: ROUTES.SHIFT_NOTIFY(ID), handler: notifyMore },
  { method: 'GET', path: ROUTES.STAFF_OPTIONS, handler: getStaffOptions },
  { method: 'GET', path: ROUTES.STAFF_ONBOARDING, handler: getOnboarding },
  { method: 'GET', path: ROUTES.STAFF_CREDENTIALS, handler: getCredentials },
  { method: 'PUT', path: ROUTES.STAFF_CREDENTIAL(ID), handler: updateCredential },
  { method: 'PUT', path: ROUTES.STAFF_BACKUP(ID), handler: updateBackup },
  { method: 'POST', path: ROUTES.STAFF_INVITATION_RESEND(ID), handler: resendInvitation },
  { method: 'POST', path: ROUTES.STAFF_INVITATION_ACCEPT(ID), handler: acceptInvitation },
  { method: 'GET', path: ROUTES.STAFF_AVAILABILITY(ID), handler: getAvailability },
  { method: 'PUT', path: ROUTES.STAFF_AVAILABILITY(ID), handler: updateAvailability },
  { method: 'GET', path: ROUTES.STAFF_APP(ID), handler: getEmployeeApp },
  { method: 'POST', path: ROUTES.STAFF_SHIFT_REPLY(ID), handler: replyToShift },
  { method: 'POST', path: ROUTES.STAFF_TIME_OFF(ID), handler: requestTimeOff },
  { method: 'POST', path: ROUTES.STAFF_TIME_RECORDS(ID), handler: logTime },
  { method: 'GET', path: ROUTES.ATTENDANCE, handler: getAttendance },
];
