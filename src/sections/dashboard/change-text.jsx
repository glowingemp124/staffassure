import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

/** `value` is the percentage change. Pass `previous` to name the earlier figure instead. */
export function ChangeText({ value, previous, isUpGood = false, steadyBelow = 2 }) {
  const isSteady = value === null || Math.abs(value) < steadyBelow;
  const isUp = value > 0;

  const getText = () => {
    if (value === null) return 'No earlier period to compare';
    if (isSteady) return 'About the same as the previous period';
    if (previous) return `${isUp ? 'Up' : 'Down'} from ${previous} before`;
    return `${Math.abs(value)}% ${isUp ? 'more' : 'less'} than the previous period`;
  };

  return (
    <Stack direction="row" alignItems="center" spacing={0.5}>
      {!isSteady && (
        <Iconify icon={isUp ? 'eva:arrow-upward-fill' : 'eva:arrow-downward-fill'} width={16} sx={{ flexShrink: 0, color: isUp === isUpGood ? 'success.main' : 'error.main' }} />
      )}
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {getText()}
      </Typography>
    </Stack>
  );
}
