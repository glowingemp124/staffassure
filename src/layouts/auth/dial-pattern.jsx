import { m } from 'framer-motion';

import Box from '@mui/material/Box';

const TICKS = 96;
const RINGS = [
  { radius: 150, length: 28, duration: 180 },
  { radius: 205, length: 40, duration: -260 },
];

export function DialPattern({ sx }) {
  return (
    <Box aria-hidden component="svg" viewBox="-250 -250 500 500" sx={{ right: '-24%', bottom: '-30%', width: '85%', opacity: 0.16, position: 'absolute', pointerEvents: 'none', ...sx }}>
      {RINGS.map(({ radius, length, duration }) => (
        <m.g
          key={radius}
          animate={{ rotate: Math.sign(duration) * 360 }}
          transition={{ duration: Math.abs(duration), ease: 'linear', repeat: Infinity }}
          style={{ originX: '0px', originY: '0px', transformBox: 'view-box' }}
        >
          {Array.from({ length: TICKS }, (_, index) => (
            <line key={index} y1={-radius} y2={-radius - length} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" transform={`rotate(${(index / TICKS) * 360})`} />
          ))}
        </m.g>
      ))}
    </Box>
  );
}
