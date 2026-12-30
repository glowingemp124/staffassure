import dayjs from 'dayjs';

import { fDate } from 'src/utils/format-time';

import { DASHBOARD_INTERVAL } from 'src/constants/dashboard';

const getShare = (part, total) => (total ? Number(((part / total) * 100).toFixed(1)) : null);

export const getFillRate = ({ filled, total }) => getShare(filled, total);

export const getOpenRate = ({ open, total }) => getShare(open, total);

export const getRateChange = (totals, previousTotals) => (previousTotals?.total ? Number((getFillRate(totals) - getFillRate(previousTotals)).toFixed(1)) : null);

export const getCountChange = (current, previous) => (previous ? Math.round(((current - previous) / previous) * 100) : null);

export const sumShifts = (shifts) =>
  shifts.reduce((sum, { total, filled, open }) => ({ total: sum.total + total, filled: sum.filled + filled, open: sum.open + open }), { total: 0, filled: 0, open: 0 });

export const getGreeting = () => {
  const hour = dayjs().hour();
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
};

export const getBucketLabel = ({ start }, interval) => fDate(start, interval === DASHBOARD_INTERVAL.MONTH ? 'MMM YY' : 'D MMM');

export const getBucketTitle = ({ start, end }, interval) => {
  if (interval === DASHBOARD_INTERVAL.MONTH) return fDate(start, 'MMMM YYYY');
  return start === end ? fDate(start, 'ddd, D MMM YYYY') : `${fDate(start, 'D MMM')} – ${fDate(end, 'D MMM YYYY')}`;
};

const getTicks = (min, max, step) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);

export const getCountTicks = (values) => {
  const highest = Math.max(...values, 1);
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((size) => highest / size <= 5) ?? Math.ceil(highest / 5);
  return getTicks(0, step * Math.ceil(highest / step), step);
};

export const getPercentTicks = (rates) => {
  const lowest = Math.min(...rates.filter((rate) => rate !== null), 100);
  const step = [5, 10].find((size) => (100 - lowest) / size < 4.5) ?? 20;
  return getTicks(Math.max(0, Math.floor((lowest - 1) / step) * step), 100, step);
};

export const findCurrentShift = (shifts, now) => shifts.find(({ startsAt, endsAt }) => startsAt && !now.isBefore(startsAt) && now.isBefore(endsAt));
