import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { REQUEST_TYPES, REQUEST_STATUS, EMPLOYMENT_TYPES, TIMESHEET_STATUS } from 'src/constants/workforce';

import { getActiveAlerts, notifyStaff } from './mock-alerts';
import { getUnits, createLayout } from './mock-coverage';
import { MOCK_REQUESTS } from './data/requests';
import { MOCK_STAFF_TEAMS } from './data/staff';
import { MOCK_TIME_RECORDS } from './data/timesheets';
import { MOCK_FACILITY_ACTIVITY } from './data/activity';
import { MOCK_ALERT_REPLIES, MOCK_STAFF_INVITES } from './data/workforce-tools';
import { addDays, getToday, createSchedule } from './mock-schedule';

const SAMPLE_LIFETIME_DAYS = 7;
const REQUEST_WINDOW_DAYS = 14;

export const toActivity = ({ hoursAgo, ...entry }) => ({ ...entry, _id: uuidv4(), createdAt: dayjs().subtract(hoursAgo, 'hour').toISOString() });

export const createRequest = (type, slotId, staffId, extra) => ({
  _id: uuidv4(),
  type,
  slotId,
  staffId,
  status: REQUEST_STATUS.PENDING,
  createdAt: dayjs().toISOString(),
  ...extra,
});

const toEmail = (name) => `${name.toLowerCase().replace(' ', '.')}@staff.example`;

const createStaff = (facility, teams) => {
  const positions = getUnits(facility).flatMap((unit) => unit.roles.map((role) => ({ role, homeUnitId: unit.id })));

  return teams.map((team, teamIndex) =>
    team.map(({ credentialDays, ...person }, index) => ({
      _id: uuidv4(),
      ...person,
      ...positions[index],
      email: toEmail(person.name),
      phone: `+1202555${1000 + teamIndex * 100 + index}`,
      canFloat: true,
      credentialExpiry: addDays(getToday(), credentialDays),
      createdAt: facility.createdAt,
    }))
  );
};

const createSampleRequests = (facility) => {
  const schedule = createSchedule(facility);
  const usedIds = new Set(facility.requests.flatMap(({ slotId, otherSlotId }) => [slotId, otherSlotId]));

  const findMatch = {
    [REQUEST_TYPES.PICKUP]: (slot) => !slot.staffId && facility.staff.find((person) => !schedule.getBlockReason(person, slot) && !schedule.exceedsLimit(person._id, slot)),
    [REQUEST_TYPES.OVERTIME]: (slot) => !slot.staffId && facility.staff.find((person) => !schedule.getBlockReason(person, slot) && schedule.exceedsLimit(person._id, slot)),
    [REQUEST_TYPES.PTO]: (slot) => {
      const person = schedule.getStaff(slot.staffId);
      return person?.employmentType !== EMPLOYMENT_TYPES.PRN && person;
    },
    [REQUEST_TYPES.SWAP]: (slot) => schedule.getStaff(slot.staffId),
  };

  const findPartner = (slot) =>
    schedule.getWeek(slot.date).find(({ id, date, shift, role, staffId }) => staffId && !usedIds.has(id) && date === slot.date && role === slot.role && shift !== slot.shift);

  return MOCK_REQUESTS.flatMap(({ type, daysAhead, ...extra }) => {
    const slots = Array.from({ length: REQUEST_WINDOW_DAYS }, (_, index) => schedule.getDay(addDays(getToday(), daysAhead + index))).flat();
    const slot = slots.find((item) => !usedIds.has(item.id) && !item.callOut && findMatch[type](item) && (type !== REQUEST_TYPES.SWAP || findPartner(item)));
    if (!slot) return [];
    usedIds.add(slot.id);

    const partner = type === REQUEST_TYPES.SWAP && findPartner(slot);
    if (partner) usedIds.add(partner.id);

    return createRequest(type, slot.id, findMatch[type](slot)._id, { ...extra, ...(partner && { otherSlotId: partner.id, partnerId: partner.staffId }) });
  });
};

const createSampleTimesheets = (facility) => {
  const schedule = createSchedule(facility);
  const worked = [-1, -2].flatMap((days) => schedule.getDay(addDays(getToday(), days))).filter(({ staffId }) => staffId);

  return MOCK_TIME_RECORDS.map(({ minutes, daysAgo, ...record }, index) => {
    const slot = daysAgo ? schedule.getDay(addDays(getToday(), -daysAgo)).filter(({ staffId }) => staffId)[index] : worked[index * 4];
    const scheduledHours = facility.staffing.shiftLengths[slot.shift];
    return {
      _id: uuidv4(),
      staffId: slot.staffId,
      slotId: slot.id,
      scheduledHours,
      workedHours: minutes === null ? null : Number((scheduledHours + minutes / 60).toFixed(2)),
      status: TIMESHEET_STATUS.PENDING,
      note: '',
      ...record,
    };
  });
};

const DEFAULT_PERMISSIONS = { callOuts: false, decisions: false };

export const createEmptyWorkforce = ({ name }) => ({ scheduleSeed: name, teams: [], staff: [], assignments: {}, requests: [], timesheets: [], activity: [], alerts: [], layout: {}, permissions: DEFAULT_PERMISSIONS });

const createSampleWorkforce = (facility) => {
  const staff = createStaff(facility, MOCK_STAFF_TEAMS[facility.name] ?? []);
  return {
    ...createEmptyWorkforce(facility),
    layout: undefined,
    staff: staff.flat(),
    teams: staff.map((team) => team.map(({ _id }) => _id)),
    activity: (MOCK_FACILITY_ACTIVITY[facility.name] ?? []).map(toActivity),
  };
};

const createInvitedStaff = (facility) =>
  (MOCK_STAFF_INVITES[facility.name] ?? []).map(({ credentialDays, daysAgo, ...person }) => ({
    ...person,
    _id: uuidv4(),
    email: toEmail(person.name),
    phone: '',
    homeUnitId: getUnits(facility)[0].id,
    canFloat: true,
    inBackupPool: true,
    credentialExpiry: addDays(getToday(), credentialDays),
    createdAt: dayjs().subtract(daysAgo, 'day').toISOString(),
    isInvited: true,
    lastSentAt: dayjs().subtract(daysAgo, 'day').toISOString(),
    resendCount: 0,
  }));

const addToolSamples = (facility) => {
  facility.staff = facility.staff.map((person, index) => ({ ...person, inBackupPool: person.inBackupPool ?? index % 3 === 0 }));

  const schedule = createSchedule(facility);
  const callOut = Array.from({ length: REQUEST_WINDOW_DAYS }, (_, index) => schedule.getDay(addDays(getToday(), index + 1)))
    .flat()
    .find(({ id, staffId, callOut: record }) => record && !staffId && !schedule.getOvertime(id));

  if (callOut) {
    notifyStaff(facility, callOut.id);
    facility.alerts.slice(0, MOCK_ALERT_REPLIES.length).forEach((alert, index) => alert.staffId && Object.assign(alert, { status: MOCK_ALERT_REPLIES[index] }));
  }
  facility.staff.push(...createInvitedStaff(facility));
};

/** Dated samples are topped up weekly, so a stored demo never runs out of current requests and timesheets. */
export const withWorkforce = ({ workload, ...stored }) => {
  const facility = stored.staff ? stored : { ...stored, ...createSampleWorkforce(stored) };
  if (!facility.layout) Object.assign(facility, { layout: facility.teams.length ? createLayout(facility) : {}, alerts: [], permissions: DEFAULT_PERMISSIONS, needsToolSamples: true });

  const isStale = !facility.sampledOn || dayjs().diff(facility.sampledOn, 'day') >= SAMPLE_LIFETIME_DAYS;

  if (facility.teams.length && isStale) {
    facility.requests = [...createSampleRequests(facility), ...facility.requests];
    facility.timesheets = [...createSampleTimesheets(facility), ...facility.timesheets];
    facility.sampledOn = getToday();
  }
  if (facility.needsToolSamples) {
    addToolSamples(facility);
    delete facility.needsToolSamples;
  }
  return facility;
};

export const getWorkload = (facility) => {
  const pending = facility.requests.filter(({ status }) => status === REQUEST_STATUS.PENDING);
  const pendingOvertime = pending.filter(({ type }) => type === REQUEST_TYPES.OVERTIME).length;

  return {
    activeEmployees: facility.staff.filter(({ isInvited }) => !isInvited).length,
    openAlerts: new Set(getActiveAlerts(facility).map(({ slotId }) => slotId)).size,
    pendingRequests: pending.length - pendingOvertime,
    pendingOvertime,
    timesheetsAwaitingReview: facility.timesheets.filter(({ status }) => status === TIMESHEET_STATUS.PENDING).length,
  };
};
