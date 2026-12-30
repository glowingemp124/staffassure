import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function InfoRow({ label, value }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      justifyContent="space-between"
      sx={{ py: { xs: 1, sm: 1.25 }, borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`, '&:last-of-type': { borderBottom: 0 } }}
    >
      <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="subtitle2" component="div" sx={{ textAlign: 'right', minWidth: 0, overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
    </Stack>
  );
}
