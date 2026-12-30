import { m } from 'framer-motion';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { fPercent } from 'src/utils/format-number';

import { SHIFTS } from 'src/constants/facility';

import { ChartCard } from 'src/components/chart-card';

import { EASE } from 'src/components/animate/ease';
import { getOpenRate } from './utils';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const COLUMNS = [{ id: 'day', label: 'Day' }, ...SHIFTS.map((shift) => ({ id: shift, label: shift }))];

const formatRate = (rate) => (rate === null ? '—' : fPercent(rate));

export function GapHeatmapCard({ report, periodLabel, isLoading }) {
  const cells = (report?.byWeekday ?? []).flatMap(({ weekday, shifts }) => shifts.map((shift) => ({ ...shift, day: WEEKDAYS[weekday], rate: getOpenRate(shift) })));
  const days = (report?.byWeekday ?? []).map(({ weekday }) => WEEKDAYS[weekday]);
  const findCell = (day, shift) => cells.find((cell) => cell.day === day && cell.name === shift);

  const highest = Math.max(...cells.map(({ rate }) => rate ?? 0), 0);
  const hardest = highest > 0 ? cells.find(({ rate }) => rate === highest) : null;

  const renderCell = (day, shift, index) => {
    const cell = findCell(day, shift);
    const strength = highest && cell.rate ? 10 + (cell.rate / highest) * 80 : 4;

    return (
      <Tooltip key={`${day}-${shift}`} title={`${day} ${shift.toLowerCase()}: ${cell.open} of ${cell.total} unfilled`}>
        <Box
          component={m.div}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.35, delay: index * 0.02, ease: EASE }}
          sx={{
            height: { xs: 28, sm: 48 },
            display: 'grid',
            borderRadius: { xs: 1, sm: 1.5 },
            placeItems: 'center',
            typography: 'caption',
            fontWeight: 'fontWeightSemiBold',
            color: strength > 68 ? 'primary.contrastText' : 'text.primary',
            bgcolor: (theme) => `color-mix(in srgb, ${theme.vars.palette.primary.main} ${strength}%, ${theme.vars.palette.background.paper})`,
            ...(cell === hardest && { outline: '2px solid', outlineColor: 'text.primary', outlineOffset: 2 }),
          }}
        >
          {cell.rate === null ? '—' : `${Math.round(cell.rate)}%`}
        </Box>
      </Tooltip>
    );
  };

  return (
    <ChartCard
      title="When gaps happen"
      subheader={`Share of positions unfilled, ${periodLabel}`}
      columns={COLUMNS}
      rows={days.map((day) => ({ id: day, day, ...Object.fromEntries(SHIFTS.map((shift) => [shift, formatRate(findCell(day, shift).rate)])) }))}
      height={240}
      isLoading={isLoading}
    >
      <Box
        key={report?.start}
        sx={{
          gap: { xs: 0.75, sm: 1 },
          gridAutoFlow: { xs: 'column', sm: 'row' },
          gridTemplateRows: { xs: 'repeat(8, auto)', sm: 'none' },
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: { xs: '32px repeat(3, minmax(0, 1fr))', sm: '80px repeat(7, minmax(0, 1fr))' },
        }}
      >
        <span />
        {days.map((day) => (
          <Typography key={day} variant="caption" sx={{ textAlign: { sm: 'center' }, color: 'text.secondary' }}>
            {day.slice(0, 3)}
          </Typography>
        ))}
        {SHIFTS.map((shift, row) => [
          <Typography key={shift} variant="caption" sx={{ textAlign: { xs: 'center', sm: 'left' }, color: 'text.secondary' }}>
            {shift}
          </Typography>,
          ...days.map((day, column) => renderCell(day, shift, row * 3 + column)),
        ])}
      </Box>

      {hardest && (
        <Typography variant="body2" sx={{ mt: { xs: 2, sm: 3 }, color: 'text.secondary' }}>
          Hardest to staff:{' '}
          <Box component="span" sx={{ color: 'text.primary', typography: 'subtitle2' }}>
            {hardest.day} {hardest.name.toLowerCase()}
          </Box>
          , with {formatRate(hardest.rate)} of positions unfilled.
        </Typography>
      )}
    </ChartCard>
  );
}
