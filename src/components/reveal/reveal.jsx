import { m } from 'framer-motion';
import { EASE } from 'src/components/animate/ease';

import Box from '@mui/material/Box';

export function Reveal({ order = 0, children, sx }) {
  return (
    <Box
      component={m.div}
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: order * 0.07, ease: EASE }}
      sx={{ minWidth: 0, display: 'grid', '& > .MuiCard-root': { minWidth: 0 }, ...sx }}
    >
      {children}
    </Box>
  );
}
