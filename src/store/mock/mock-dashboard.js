import dayjs from 'dayjs';

import { SHIFTS } from 'src/constants/facility';
import { DASHBOARD_PERIOD, DASHBOARD_INTERVAL } from 'src/constants/dashboard';

import { sumCoverage, getFacilityCoverage } from './mock-coverage';

const DATE_FORMAT = 'YYYY-MM-DD';

export const getShiftTotals = (coverage) => SHIFTS.map((name, index) => ({ name, ...sumCoverage(coverage.flatMap(({ units }) => units.map((unit) => unit.shifts[index]))) }));

const getSharedHours = (facilities) => {
  const [first, ...others] = facilities.map(({ staffing: { dayShiftStart, shiftLengths } }) => ({ dayShiftStart, shiftLengths }));
  return first && others.every((hours) => JSON.stringify(hours) === JSON.stringify(first)) ? first : null;
};

export const getShiftBoard = (facilities) => {
  const hours = getSharedHours(facilities);
  const day = dayjs()
    .subtract(hours?.dayShiftStart ?? 0, 'hour')
    .startOf('day');
  const totals = getShiftTotals(facilities.map((facility) => getFacilityCoverage(facility, day.format(DATE_FORMAT))));

  let startsAt = day.add(hours?.dayShiftStart ?? 0, 'hour');
  const shifts = totals.map((shift, index) => {
    if (!hours) return { ...shift, startsAt: null, endsAt: null };
    const endsAt = startsAt.add(hours.shiftLengths[index], 'hour');
    const timed = { ...shift, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString() };
    startsAt = endsAt;
    return timed;
  });

  return { date: day.format(DATE_FORMAT), shifts };
};

const PERIOD_START = {
  [DASHBOARD_PERIOD.LAST_7_DAYS]: (end) => end.subtract(6, 'day'),
  [DASHBOARD_PERIOD.LAST_30_DAYS]: (end) => end.subtract(29, 'day'),
  [DASHBOARD_PERIOD.LAST_3_MONTHS]: (end) => end.subtract(3, 'month').add(1, 'day'),
  [DASHBOARD_PERIOD.LAST_12_MONTHS]: (end) => end.subtract(12, 'month').add(1, 'day'),
};

const getInterval = (days) => {
  if (days <= 31) return DASHBOARD_INTERVAL.DAY;
  return days <= 120 ? DASHBOARD_INTERVAL.WEEK : DASHBOARD_INTERVAL.MONTH;
};

const getDayCoverage = (facilities, date) => {
  const coverage = facilities.map((facility) => getFacilityCoverage(facility, date));
  return { facilities: coverage.map((item) => item.coverage), shifts: getShiftTotals(coverage) };
};

const getDailyCoverage = (facilities, start, days) =>
  Array.from({ length: days }, (_, index) => {
    const day = start.add(index, 'day');
    const date = day.format(DATE_FORMAT);
    return { date, weekday: day.day(), ...getDayCoverage(facilities, date) };
  });

const sumDays = (days) => sumCoverage(days.flatMap((day) => day.facilities));

const groupDays = (days, interval) => {
  const getKey = {
    [DASHBOARD_INTERVAL.DAY]: (day) => day.date,
    [DASHBOARD_INTERVAL.WEEK]: (day, index) => Math.floor(index / 7),
    [DASHBOARD_INTERVAL.MONTH]: (day) => day.date.slice(0, 7),
  }[interval];

  const groups = new Map();
  days.forEach((day, index) => {
    const key = getKey(day, index);
    groups.set(key, [...(groups.get(key) ?? []), day]);
  });

  return [...groups.values()].map((group) => ({ start: group[0].date, end: group.at(-1).date, ...sumDays(group) }));
};

export const getPeriodReport = (allFacilities, activeFacilities, { date, period }) => {
  const end = dayjs(date);
  const createdDates = allFacilities.map(({ createdAt }) => dayjs(createdAt).startOf('day'));
  const earliest = createdDates.reduce((first, current) => (current.isBefore(first) ? current : first), end);
  const start = PERIOD_START[period]?.(end) ?? earliest;
  const length = end.diff(start, 'day') + 1;
  const previousStart = start.subtract(length, 'day');

  const days = getDailyCoverage(activeFacilities, start, length);
  const interval = getInterval(length);
  const hasPrevious = period !== DASHBOARD_PERIOD.ALL_TIME && !previousStart.isBefore(earliest);

  return {
    start: start.format(DATE_FORMAT),
    end: date,
    interval,
    totals: sumDays(days),
    previousTotals: hasPrevious ? sumDays(getDailyCoverage(activeFacilities, previousStart, length)) : null,
    newFacilities: createdDates.filter((created) => !created.isBefore(start)).length,
    trend: groupDays(days, interval).map((bucket) => ({ ...bucket, facilityCount: createdDates.filter((created) => !created.isAfter(bucket.end)).length })),
    byWeekday: [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
      const matching = days.filter((day) => day.weekday === weekday);
      return { weekday, shifts: SHIFTS.map((name, index) => ({ name, ...sumCoverage(matching.map((day) => day.shifts[index])) })) };
    }),
    byFacility: activeFacilities.map(({ _id, name }, index) => ({ _id, name, ...sumCoverage(days.map((day) => day.facilities[index])) })),
  };
};
