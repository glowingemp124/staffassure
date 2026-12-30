import { StatCardGrid } from 'src/components/stat-card';

export function OperationsStats({ coverage, pendingOvertime, isLoading }) {
  const stats = [
    { title: 'Published positions', value: `${coverage?.filled} / ${coverage?.total}`, icon: 'solar:calendar-mark-bold', color: 'success' },
    { title: 'Unfilled positions', value: coverage?.open, icon: 'solar:user-cross-bold', color: 'warning' },
    { title: 'Call-outs', value: coverage?.callOuts, icon: 'solar:phone-calling-bold', color: 'error' },
    { title: 'Pending overtime', value: pendingOvertime, icon: 'solar:clock-circle-bold', color: 'info' },
  ];

  return <StatCardGrid stats={stats} isLoading={isLoading} />;
}
