import { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useResponsive } from 'src/hooks/use-responsive';

import { EASE } from 'src/components/animate/ease';
import { getBucketLabel, getBucketTitle } from './utils';

const AXIS_WIDTH = 44;

function Bars({ bucket, index, toPercent, isDimmed }) {
  return (
    <Box
      component={m.div}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.6, delay: index * 0.018, ease: EASE }}
      sx={{
        left: '50%',
        bottom: 0,
        width: '68%',
        maxWidth: 40,
        display: 'flex',
        overflow: 'hidden',
        translate: '-50% 0',
        position: 'absolute',
        transformOrigin: 'bottom',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        borderRadius: '6px 6px 0 0',
        transition: 'opacity 0.2s',
        opacity: isDimmed ? 0.45 : 1,
        height: `${toPercent(bucket.open)}%`,
        backgroundColor: (theme) => `color-mix(in srgb, ${theme.vars.palette.primary.main} 16%, transparent)`,
        backgroundImage: (theme) => {
          const line = `color-mix(in srgb, ${theme.vars.palette.primary.main} 55%, transparent)`;
          return `repeating-linear-gradient(135deg, ${line} 0 1.5px, transparent 1.5px 6px)`;
        },
      }}
    >
      {!!bucket.callOuts && <Box sx={{ bgcolor: 'primary.main', borderRadius: '4px 4px 0 0', height: `${(bucket.callOuts / bucket.open) * 100}%` }} />}
    </Box>
  );
}

function Line({ points }) {
  const path = points.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${100 - y}`).join(' ');

  return (
    <Box
      component={m.svg}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      initial={{ clipPath: 'inset(-5% 100% -5% 0%)' }}
      animate={{ clipPath: 'inset(-5% 0% -5% 0%)' }}
      transition={{ duration: 1, ease: EASE }}
      sx={{ inset: 0, width: 1, height: 1, overflow: 'visible', position: 'absolute', color: 'primary.main' }}
    >
      <path d={`${path} L${points.at(-1).x} 100 L${points[0].x} 100 Z`} fill="currentColor" fillOpacity={0.12} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </Box>
  );
}

export function TrendPlot({ trend, interval, type, ticks, getValue, formatTick, reference, renderTooltip, label, height = 260 }) {
  const isDesktop = useResponsive('up', 'sm');
  const [activeIndex, setActiveIndex] = useState(null);

  const min = ticks[0];
  const max = ticks.at(-1);
  const toPercent = (value) => ((value - min) / (max - min)) * 100;
  const toX = (index) => ((index + 0.5) / trend.length) * 100;
  const labelEvery = Math.ceil(trend.length / (isDesktop ? 8 : 4));

  const points = trend.map((bucket, index) => ({ x: toX(index), value: getValue(bucket) })).filter(({ value }) => value !== null);
  const linePoints = points.map(({ x, value }) => ({ x, y: toPercent(value) }));
  const active = trend[activeIndex];

  const handleKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === 'Escape') setActiveIndex(null);
    if (!step) return;
    event.preventDefault();
    setActiveIndex((index) => Math.min(trend.length - 1, Math.max(0, (index ?? trend.length - 1) + (index === null ? 0 : step))));
  };

  return (
    <Box
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the left and right arrow keys to read each value.`}
      onKeyDown={handleKeyDown}
      onBlur={() => setActiveIndex(null)}
      onPointerLeave={() => setActiveIndex(null)}
      sx={{ pt: 1, pb: 3.5, borderRadius: 1, position: 'relative', '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 4 } }}
    >
      <Box sx={{ height: { xs: 190, sm: height }, ml: `${AXIS_WIDTH}px`, position: 'relative' }}>
        {ticks.map((tick) => (
          <Box key={tick} sx={{ left: 0, right: 0, height: '1px', bgcolor: 'divider', position: 'absolute', bottom: `${toPercent(tick)}%` }}>
            <Typography variant="caption" sx={{ top: -9, right: '100%', pr: 1.5, color: 'text.secondary', position: 'absolute', whiteSpace: 'nowrap' }}>
              {formatTick(tick)}
            </Typography>
          </Box>
        ))}

        {type === 'line' && linePoints.length > 0 && <Line points={linePoints} />}

        {reference !== undefined && reference !== null && (
          <Box sx={{ left: 0, right: 0, position: 'absolute', borderTop: '1.5px dashed', borderColor: 'text.secondary', bottom: `${toPercent(reference)}%` }} />
        )}

        <Box sx={{ inset: 0, display: 'flex', position: 'absolute' }}>
          {trend.map((bucket, index) => (
            <Box
              key={bucket.start}
              onPointerEnter={() => setActiveIndex(index)}
              onPointerDown={() => setActiveIndex(index)}
              sx={{ flex: '1 1 0', minWidth: 0, position: 'relative', borderRadius: 1, ...(index === activeIndex && { bgcolor: 'action.hover' }) }}
            >
              {type === 'bars' && <Bars bucket={bucket} index={index} toPercent={toPercent} isDimmed={activeIndex !== null && index !== activeIndex} />}
              {index % labelEvery === 0 && (
                <Typography
                  variant="caption"
                  sx={{
                    top: '100%',
                    left: '50%',
                    mt: 1,
                    position: 'absolute',
                    whiteSpace: 'nowrap',
                    translate: '-50% 0',
                    color: index === activeIndex ? 'text.primary' : 'text.secondary',
                  }}
                >
                  {getBucketLabel(bucket, interval)}
                </Typography>
              )}
            </Box>
          ))}
        </Box>

        {type === 'line' && active && getValue(active) !== null && (
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              position: 'absolute',
              border: '2px solid',
              bgcolor: 'primary.main',
              translate: '-50% 50%',
              pointerEvents: 'none',
              borderColor: 'background.paper',
              left: `${toX(activeIndex)}%`,
              bottom: `${toPercent(getValue(active))}%`,
              transition: 'left 0.18s, bottom 0.18s',
            }}
          />
        )}

        <AnimatePresence>
          {active && (
            <Box
              key="tooltip"
              component={m.div}
              role="status"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              sx={{
                p: 1.5,
                top: 0,
                zIndex: 2,
                minWidth: 176,
                borderRadius: 1.5,
                position: 'absolute',
                pointerEvents: 'none',
                bgcolor: 'background.paper',
                boxShadow: (theme) => theme.customShadows.dropdown,
                transition: 'left 0.18s, right 0.18s',
                ...(toX(activeIndex) > 50 ? { right: `calc(${100 - toX(activeIndex)}% + 20px)` } : { left: `calc(${toX(activeIndex)}% + 20px)` }),
              }}
            >
              <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
                {getBucketTitle(active, interval)}
              </Typography>
              {renderTooltip(active).map(([name, value]) => (
                <Stack key={name} direction="row" spacing={3} justifyContent="space-between">
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {name}
                  </Typography>
                  <Typography variant="subtitle2">{value}</Typography>
                </Stack>
              ))}
            </Box>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}
