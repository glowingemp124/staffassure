import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

export function CoverageMeter({ filled, total }) {
  const percent = total ? Math.round((filled / total) * 100) : 0;

  return (
    <Box sx={{ minWidth: 140 }}>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
        <Typography variant="subtitle2">{`${filled} / ${total}`}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{`${percent}%`}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={percent} color="primary" aria-label={`${filled} of ${total} positions filled`} />
    </Box>
  );
}
