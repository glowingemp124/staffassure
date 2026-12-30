export const DASHBOARD_PERIOD = {
  LAST_7_DAYS: '7d',
  LAST_30_DAYS: '30d',
  LAST_3_MONTHS: '3m',
  LAST_12_MONTHS: '12m',
  ALL_TIME: 'all',
};

export const DASHBOARD_PERIOD_OPTIONS = [
  { value: DASHBOARD_PERIOD.LAST_7_DAYS, label: 'Last 7 days' },
  { value: DASHBOARD_PERIOD.LAST_30_DAYS, label: 'Last 30 days' },
  { value: DASHBOARD_PERIOD.LAST_3_MONTHS, label: 'Last 3 months' },
  { value: DASHBOARD_PERIOD.LAST_12_MONTHS, label: 'Last 12 months' },
  { value: DASHBOARD_PERIOD.ALL_TIME, label: 'All time' },
];

export const DASHBOARD_INTERVAL = { DAY: 'day', WEEK: 'week', MONTH: 'month' };
