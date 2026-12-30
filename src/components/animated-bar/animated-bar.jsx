import { m } from 'framer-motion';

import Box from '@mui/material/Box';

import { EASE } from 'src/components/animate/ease';

export function AnimatedBar({ percent, delay = 0, height = 6, sx }) {
  return (
    <Box sx={{ width: 1, height, overflow: 'hidden', borderRadius: 1, bgcolor: 'action.hover', ...sx }}>
      <Box
        component={m.div}
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.8, delay, ease: EASE }}
        sx={{ height: 1, borderRadius: 1, bgcolor: 'primary.main' }}
      />
    </Box>
  );
}
