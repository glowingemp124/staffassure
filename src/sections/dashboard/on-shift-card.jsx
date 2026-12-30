import dayjs from 'dayjs';
import { m } from 'framer-motion';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

import { Iconify } from 'src/components/iconify';
import { AnimateNumber } from 'src/components/animate';

import { EASE } from 'src/components/animate/ease';
import { useNow } from './use-now';
import { sumShifts, findCurrentShift } from './utils';

const white = (opacity) => (theme) => varAlpha(theme.vars.palette.common.whiteChannel, opacity);

const getTimeLeft = (endsAt, now) => {
  const minutes = dayjs(endsAt).diff(now, 'minute');
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m left` : `${minutes}m left`;
};

export function OnShiftCard({ shiftBoard, isLoading }) {
  const now = useNow();

  if (isLoading) return <Skeleton variant="rounded" sx={{ height: { xs: 126, sm: 168 }, borderRadius: 2 }} />;

  const current = findCurrentShift(shiftBoard.shifts, now);
  const { filled, total } = current ?? sumShifts(shiftBoard.shifts);
  const progress = current ? (now.diff(current.startsAt) / dayjs(current.endsAt).diff(current.startsAt)) * 100 : (filled / (total || 1)) * 100;

  return (
    <Card
      sx={{
        p: { xs: 2, sm: 2.5 },
        gap: { xs: 1, sm: 0 },
        height: 1,
        display: 'flex',
        minHeight: { sm: 168 },
        color: 'primary.contrastText',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundImage: (theme) => `linear-gradient(135deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.primary.dark})`,
        boxShadow: (theme) => `0 12px 28px -10px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.5)}`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Iconify icon="solar:clock-circle-bold-duotone" width={20} />
        <Typography variant="subtitle2">{current ? `${current.name} shift, on now` : 'Staffed today'}</Typography>
      </Stack>

      <Typography variant="h3" component="p">
        <AnimateNumber value={filled} />
        <Box component="span" sx={{ typography: 'subtitle1', color: white(0.8) }}>
          {` of ${total} staffed`}
        </Box>
      </Typography>

      <div>
        <Box aria-hidden sx={{ height: 6, borderRadius: 1, overflow: 'hidden', bgcolor: white(0.24) }}>
          <Box
            component={m.div}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, delay: 0.3, ease: EASE }}
            sx={{ height: 1, borderRadius: 1, bgcolor: 'common.white' }}
          />
        </Box>
        <Typography variant="caption" component="p" sx={{ mt: 1, color: white(0.88) }}>
          {current ? `${getTimeLeft(current.endsAt, now)}, ends ${dayjs(current.endsAt).format('h A')}` : 'Across all shifts'}
        </Typography>
      </div>
    </Card>
  );
}
