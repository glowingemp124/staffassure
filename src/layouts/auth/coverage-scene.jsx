import { useState, useEffect } from 'react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EASE } from 'src/components/animate/ease';
import { IconTile } from 'src/components/icon-tile';
import { RadialGauge } from 'src/components/radial-gauge';
import { AnimatedBar } from 'src/components/animated-bar';
import { InitialsAvatar } from 'src/components/initials-avatar';

const OPEN_DURATION = 2800;
const FILLED_DURATION = 4600;
const POSITIONS = 4;

const CONFIRMED = [
  { name: 'Elena Marsh', position: 'Charge nurse' },
  { name: 'Tomas Reed', position: 'Caregiver' },
  { name: 'Priya Nair', position: 'Med tech' },
];

const REPLACEMENT = { name: 'Joel Adams', position: 'Caregiver' };

const cardSx = { borderRadius: 2.5, boxShadow: '0 24px 48px -16px rgba(0, 0, 0, 0.32)' };

const swap = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.35, ease: EASE },
};

function useIsFilled() {
  const isReduced = useReducedMotion();
  const [isFilled, setIsFilled] = useState(false);

  useEffect(() => {
    if (isReduced) return undefined;
    const timer = setTimeout(() => setIsFilled(!isFilled), isFilled ? FILLED_DURATION : OPEN_DURATION);
    return () => clearTimeout(timer);
  }, [isFilled, isReduced]);

  return isReduced || isFilled;
}

function StaffRow({ name, position }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1.5, height: 56 }}>
      <InitialsAvatar name={name} sx={{ width: 36, height: 36 }} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          {name}
        </Typography>
        <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary' }}>
          {position}
        </Typography>
      </Box>
      <Iconify icon="solar:check-circle-bold" width={20} sx={{ color: 'success.main' }} />
    </Stack>
  );
}

function OpenRow() {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        px: 1.5,
        height: 56,
        borderRadius: 1.5,
        border: '1px dashed',
        borderColor: 'warning.main',
        bgcolor: (theme) => varAlpha(theme.vars.palette.warning.mainChannel, 0.1),
      }}
    >
      <Box sx={{ width: 36, height: 36, display: 'grid', borderRadius: '50%', placeItems: 'center', color: 'warning.main', border: '1px dashed' }}>
        <Iconify icon="solar:user-plus-bold" width={18} />
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          Open position
        </Typography>
        <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary' }}>
          {REPLACEMENT.position}
        </Typography>
      </Box>
    </Stack>
  );
}

export function CoverageScene() {
  const isFilled = useIsFilled();
  const filled = isFilled ? POSITIONS : POSITIONS - 1;
  const percent = (filled / POSITIONS) * 100;

  return (
    <Box aria-hidden sx={{ gap: 2, display: 'grid', alignItems: 'stretch', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)' }}>
      <Paper component={m.div} initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} sx={{ ...cardSx, p: 2.5 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <IconTile icon="solar:sunset-bold-duotone" />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" noWrap>
              Evening shift
            </Typography>
            <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary' }}>
              Memory Care, 3 PM–11 PM
            </Typography>
          </Box>
          <Typography variant="subtitle2" sx={{ whiteSpace: 'nowrap' }}>
            {filled} / {POSITIONS}
          </Typography>
        </Stack>

        <AnimatedBar percent={percent} sx={{ mb: 1.5 }} />

        <Stack spacing={0.5}>
          {CONFIRMED.map((staff) => (
            <StaffRow key={staff.name} {...staff} />
          ))}
          <Box sx={{ height: 56 }}>
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={isFilled ? 'filled' : 'open'} {...swap}>
                {isFilled ? <StaffRow {...REPLACEMENT} /> : <OpenRow />}
              </m.div>
            </AnimatePresence>
          </Box>
        </Stack>
      </Paper>

      <Stack spacing={2}>
        <Paper
          component={m.div}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          sx={{ ...cardSx, p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1, textAlign: 'center' }}>
            Coverage
          </Typography>
          <RadialGauge percent={percent} sx={{ maxWidth: 148 }}>
            <Typography variant="h4" component="p">
              {percent}%
            </Typography>
          </RadialGauge>
        </Paper>

        <Paper
          component={m.div}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
          sx={{ ...cardSx, p: 2, minHeight: 104 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={isFilled ? 'covered' : 'open'} {...swap}>
              <Label color={isFilled ? 'success' : 'warning'} sx={{ mb: 1 }}>
                {isFilled ? 'Covered' : '1 open'}
              </Label>
              <Typography variant="body2">{isFilled ? `${REPLACEMENT.name.split(' ')[0]} picked up the shift` : 'Finding someone available'}</Typography>
            </m.div>
          </AnimatePresence>
        </Paper>
      </Stack>
    </Box>
  );
}
