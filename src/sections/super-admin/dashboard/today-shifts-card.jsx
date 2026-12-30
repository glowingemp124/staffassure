import dayjs from 'dayjs';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { RadialGauge } from 'src/components/radial-gauge';
import { AnimateNumber } from 'src/components/animate';

import { useNow } from './use-now';
import { IconTile } from 'src/components/icon-tile';
import { AnimatedBar } from 'src/components/animated-bar';
import { sumShifts, getFillRate, findCurrentShift } from './utils';

const SHIFT_ICONS = ['solar:sun-2-bold-duotone', 'solar:sunset-bold-duotone', 'solar:moon-stars-bold-duotone'];

export function TodayShiftsCard({ shiftBoard, isLoading }) {
  const now = useNow();
  const shifts = shiftBoard?.shifts ?? [];
  const current = findCurrentShift(shifts, now);
  const totals = sumShifts(shifts);
  const rate = getFillRate(totals);

  const renderShift = (shift, index) => (
    <Stack key={shift.name} direction="row" alignItems="center" spacing={1.5}>
      <IconTile icon={SHIFT_ICONS[index]} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
          <Typography variant="subtitle2">{shift.name}</Typography>
          {shift === current ? (
            <Label color="success">On now</Label>
          ) : (
            shift.startsAt && (
              <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
                {dayjs(shift.startsAt).format('h A')}–{dayjs(shift.endsAt).format('h A')}
              </Typography>
            )
          )}
          <Typography variant="subtitle2" sx={{ pl: 1, ml: 'auto !important', whiteSpace: 'nowrap' }}>
            {shift.filled} / {shift.total}
          </Typography>
        </Stack>
        <AnimatedBar percent={getFillRate(shift) ?? 0} delay={0.3 + index * 0.1} />
      </Box>
    </Stack>
  );

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title="Today’s shifts"
        subheader="Positions filled across active facilities"
        action={
          <Button component={RouterLink} href={paths.superAdmin.operations.root} size="small">
            View all
          </Button>
        }
      />
      <Box sx={{ p: { xs: 2, sm: 3 }, gap: { xs: 2, sm: 3 }, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {isLoading ? (
          <Skeleton variant="rounded" height={360} />
        ) : (
          <>
            <RadialGauge percent={rate ?? 0} sx={{ maxWidth: { xs: 168, sm: 220 } }}>
              <Typography variant="h3" component="p">
                {rate === null ? '—' : <AnimateNumber value={rate} format={(value) => `${Math.round(value)}%`} />}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {totals.open ? `${totals.open} still open` : 'Fully staffed'}
              </Typography>
            </RadialGauge>
            <Stack spacing={{ xs: 2, sm: 2.5 }}>{shifts.map(renderShift)}</Stack>
          </>
        )}
      </Box>
    </Card>
  );
}
