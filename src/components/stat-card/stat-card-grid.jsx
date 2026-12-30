import Box from '@mui/material/Box';

import { StatCard } from './stat-card';

export function StatCardGrid({ stats, isLoading, sx }) {
  return (
    <Box
      sx={{ gap: { xs: 1.5, sm: 3 }, mb: { xs: 1.5, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, ...sx }}
    >
      {stats.map((stat) => (
        <StatCard key={stat.title} isLoading={isLoading} {...stat} />
      ))}
    </Box>
  );
}
