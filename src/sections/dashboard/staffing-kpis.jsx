import dayjs from 'dayjs';

import { fNumber, fPercent } from 'src/utils/format-number';

import { getFillRate, getRateChange, getCountChange } from './utils';

const getDailyAverage = (count, { start, end }) => {
  if (!count) return 'None in this period';
  const average = count / (dayjs(end).diff(start, 'day') + 1);
  return average < 1 ? 'Less than 1 a day' : `About ${Math.round(average)} a day`;
};

export const getStaffingKpis = (report) => {
  const { totals, previousTotals } = report ?? {};

  const toCountKpi = (key) =>
    totals && {
      value: totals[key],
      format: fNumber,
      summary: getDailyAverage(totals[key], report),
      change: { value: getCountChange(totals[key], previousTotals?.[key]) },
    };

  return [
    {
      title: 'Coverage',
      icon: 'solar:shield-check-bold-duotone',
      ...(totals && {
        value: getFillRate(totals),
        format: fPercent,
        summary: `${fNumber(totals.filled)} of ${fNumber(totals.total)} positions filled`,
        change: { value: getRateChange(totals, previousTotals), previous: previousTotals && fPercent(getFillRate(previousTotals)), isUpGood: true, steadyBelow: 0.5 },
      }),
    },
    { title: 'Unfilled', icon: 'solar:user-cross-bold-duotone', ...toCountKpi('open') },
    { title: 'Call-outs', icon: 'solar:phone-calling-bold-duotone', ...toCountKpi('callOuts') },
  ];
};
