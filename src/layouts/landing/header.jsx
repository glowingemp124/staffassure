import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Container from '@mui/material/Container';

import { varAlpha } from 'src/theme/styles';

import { Logo } from 'src/components/logo';

import { EntryButtons } from './entry-buttons';
import { scrollToTop, LANDING_SECTIONS } from './sections';
import { ThemeToggle } from '../components/theme-toggle';

export function LandingHeader() {
  return (
    <Box
      component="header"
      sx={{
        top: 0,
        zIndex: 'appBar',
        position: 'sticky',
        backdropFilter: 'blur(12px)',
        bgcolor: (theme) => varAlpha(theme.vars.palette.background.defaultChannel, 0.86),
      }}
    >
      <Container maxWidth="xl" sx={{ gap: { xs: 1, sm: 2 }, display: 'flex', alignItems: 'center', height: { xs: 60, sm: 72 } }}>
        <Logo href="/" onClick={scrollToTop} sx={{ '@media (max-width: 389px)': { '& > span': { display: 'none' } } }} />

        <Box component="nav" aria-label="Page sections" sx={{ gap: 4, mx: 'auto', display: { xs: 'none', md: 'flex' } }}>
          {Object.values(LANDING_SECTIONS).map(({ id, label }) => (
            <Link key={id} href={`#${id}`} color="text.secondary" variant="subtitle2" underline="none" sx={{ py: 1, '&:hover': { color: 'text.primary' } }}>
              {label}
            </Link>
          ))}
        </Box>

        <Box sx={{ gap: { xs: 0.25, sm: 1 }, display: 'flex', alignItems: 'center', flexDirection: 'row-reverse', ml: { xs: 'auto', md: 0 } }}>
          <EntryButtons showAdmin primaryProps={{ sx: { whiteSpace: 'nowrap' } }} />
          <ThemeToggle />
        </Box>
      </Container>
    </Box>
  );
}
