import { m } from 'framer-motion';

import Box from '@mui/material/Box';

const TICKS = 41;
const SWEEP = 260;
const CENTER = 100;

const getTick = (index) => {
  const angle = ((-90 - SWEEP / 2 + (index / (TICKS - 1)) * SWEEP) * Math.PI) / 180;
  const point = (radius) => [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)];
  const [x1, y1] = point(72);
  const [x2, y2] = point(92);
  return { x1, y1, x2, y2 };
};

export function RadialGauge({ percent, children, sx }) {
  const filledTicks = Math.round((percent / 100) * TICKS);

  return (
    <Box sx={{ mx: 'auto', width: 1, maxWidth: 260, position: 'relative', ...sx }}>
      <Box component="svg" viewBox="0 0 200 168" aria-hidden sx={{ width: 1, display: 'block' }}>
        {Array.from({ length: TICKS }, (_, index) => {
          const isFilled = index < filledTicks;

          return (
            <Box
              key={index}
              component={m.line}
              {...getTick(index)}
              strokeWidth={5}
              strokeLinecap="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: index * 0.018 }}
              sx={{ stroke: (theme) => (isFilled ? theme.vars.palette.primary.main : theme.vars.palette.action.disabledBackground), transition: 'stroke 0.4s' }}
            />
          );
        })}
      </Box>
      <Box sx={{ inset: 0, top: '12%', display: 'flex', position: 'absolute', alignItems: 'center', flexDirection: 'column', justifyContent: 'center' }}>{children}</Box>
    </Box>
  );
}
