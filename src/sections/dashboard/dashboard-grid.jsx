import Box from '@mui/material/Box';

export function DashboardGrid({ isUpdating, children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 1.5, sm: 3 },
        transition: 'opacity 0.25s',
        opacity: isUpdating ? 0.6 : 1,
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(12, minmax(0, 1fr))' },
      }}
    >
      {children}
    </Box>
  );
}
