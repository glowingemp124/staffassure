import { m } from 'framer-motion';

import Box from '@mui/material/Box';

import { EASE } from 'src/components/animate/ease';

const LAYERS = [
  { color: 'secondary.main', offset: 44, path: 'M0 92C260 80 430 124 700 100C980 74 1160 8 1440 6V200H0Z' },
  { color: 'primary.main', offset: 26, path: 'M0 114C280 108 470 136 740 116C1010 94 1200 42 1440 38V200H0Z' },
  { color: 'grey.800', offset: 0, path: 'M0 133C320 127 560 141 800 130C1060 115 1240 82 1440 78V200H0Z' },
];

/** The curve from the client's brand board. The layers rise into place as it scrolls into view. */
export function FooterWave() {
  return (
    <Box
      component={m.svg}
      aria-hidden
      viewBox="0 0 1440 140"
      preserveAspectRatio="none"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      sx={{ width: 1, mb: '-1px', display: 'block', height: { xs: 64, sm: 104, md: 140 } }}
    >
      {LAYERS.map(({ color, offset, path }) => (
        <Box
          key={color}
          component={m.path}
          d={path}
          variants={{ hidden: { y: offset }, visible: { y: 0 } }}
          transition={{ duration: 1.1, ease: EASE }}
          sx={{ fill: (theme) => color.split('.').reduce((value, key) => value[key], theme.vars.palette) }}
        />
      ))}
    </Box>
  );
}
