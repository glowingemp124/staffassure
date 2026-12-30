import { m } from 'framer-motion';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { DialPattern } from 'src/layouts/auth';
import { varAlpha } from 'src/theme/styles';
import { EntryButtons } from 'src/layouts/landing';

import { EASE } from 'src/components/animate/ease';

import { ScheduleDemo } from './schedule-demo';

const rise = (delay) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease: EASE } });

export function Hero() {
  return (
    <Box sx={{ px: { xs: 1, sm: 2 } }}>
      <Box
        component="section"
        sx={{
          overflow: 'hidden',
          position: 'relative',
          color: 'common.white',
          borderRadius: { xs: 2.5, sm: 4 },
          px: { xs: 2, sm: 5, lg: 8 },
          py: { xs: 4, sm: 7, lg: 9 },
          backgroundImage: (theme) => `linear-gradient(150deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.primary.dark})`,
        }}
      >
        <DialPattern sx={{ right: { xs: '-60%', lg: '-14%' }, bottom: { xs: '-12%', lg: '-32%' }, width: { xs: '150%', lg: '66%' } }} />

        <Box
          sx={{
            mx: 'auto',
            maxWidth: 1280,
            display: 'grid',
            position: 'relative',
            alignItems: 'center',
            gap: { xs: 4, sm: 6, lg: 8 },
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1.25fr)' },
          }}
        >
          <Box component={m.div} {...rise(0)}>
            <Typography variant="h1" sx={{ lineHeight: 1.08, letterSpacing: '-0.025em', textWrap: 'balance' }}>
              No shift left uncovered.
            </Typography>
            <Typography
              sx={{ mt: { xs: 1.5, sm: 2.5 }, maxWidth: 480, fontSize: { sm: 18 }, lineHeight: 1.6, color: (theme) => varAlpha(theme.vars.palette.common.whiteChannel, 0.88) }}
            >
              Staff scheduling for assisted living and memory care. See gaps early, find qualified people to fill them and publish the week from one place.
            </Typography>
            <Box sx={{ mt: { xs: 2.5, sm: 4 }, gap: 1.5, display: 'flex' }}>
              <EntryButtons
                size="large"
                primaryProps={{ sx: { px: 3, color: 'primary.dark', bgcolor: 'common.white', '&:hover': { bgcolor: 'grey.200' } } }}
              />
            </Box>
          </Box>

          <Box component={m.div} {...rise(0.15)} sx={{ minWidth: 0 }}>
            <ScheduleDemo />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
