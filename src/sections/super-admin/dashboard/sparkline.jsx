import { m } from 'framer-motion';

import Box from '@mui/material/Box';

import { EASE } from 'src/components/animate/ease';

const WIDTH = 100;
const HEIGHT = 40;
const MAX_POINTS = 10;

const smooth = (values) => {
  const size = Math.ceil(values.length / MAX_POINTS);
  const groups = Array.from({ length: Math.ceil(values.length / size) }, (_, index) => values.slice(index * size, (index + 1) * size));
  return groups.map((group) => group.reduce((sum, value) => sum + value, 0) / group.length);
};

const getPath = (values) => {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values.map((value, index) => [(index / (values.length - 1)) * WIDTH, HEIGHT - 3 - ((value - min) / range) * (HEIGHT - 6)]);

  return points.reduce((path, [x, y], index) => {
    if (!index) return `M${x} ${y}`;
    const [previousX, previousY] = points[index - 1];
    const middleX = (previousX + x) / 2;
    return `${path} C${middleX} ${previousY} ${middleX} ${y} ${x} ${y}`;
  }, '');
};

export function Sparkline({ values, sx }) {
  if (values.length < 2) return null;

  const path = getPath(smooth(values));

  return (
    <Box
      aria-hidden
      component={m.svg}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: 1.1, delay: 0.25, ease: EASE }}
      sx={{ height: HEIGHT, display: 'block', color: 'primary.main', ...sx }}
    >
      <path d={`${path} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`} fill="currentColor" fillOpacity={0.1} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </Box>
  );
}
