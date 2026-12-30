import { fPercent } from 'src/utils/format-number';

import { ChangeLabel } from './change-label';
import { getFillRate, getRateChange, getCountChange } from './utils';

export const getStaffingKpis = ({ totals, previousTotals, trend } = {}) => {
  const scheduled = (trend ?? []).filter(({ total }) => total);

  return [
    {
      title: 'Coverage',
      icon: 'solar:shield-check-bold-duotone',
      value: totals ? getFillRate(totals) : null,
      format: fPercent,
      values: scheduled.map(getFillRate),
      change: totals && <ChangeLabel change={getRateChange(totals, previousTotals)} unit=" pts" isUpGood steadyBelow={0.5} />,
    },
    {
      title: 'Unfilled',
      icon: 'solar:user-cross-bold-duotone',
      value: totals?.open ?? null,
      values: scheduled.map(({ open, total }) => open / total),
      change: totals && <ChangeLabel change={getCountChange(totals.open, previousTotals?.open)} />,
    },
    {
      title: 'Call-outs',
      icon: 'solar:phone-calling-bold-duotone',
      value: totals?.callOuts ?? null,
      values: scheduled.map(({ callOuts, total }) => callOuts / total),
      change: totals && <ChangeLabel change={getCountChange(totals.callOuts, previousTotals?.callOuts)} />,
    },
  ];
};
