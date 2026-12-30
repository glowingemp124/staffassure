import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { APP } from 'src/constants/app';

import { Logo } from 'src/components/logo';

import { scrollToTop, LANDING_SECTIONS } from './sections';

const linkProps = { color: 'text.secondary', variant: 'body2' };

export function LandingFooter() {
  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, gap: 4, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '2fr 1fr 1fr' } }}>
        <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
          <Logo href="/" onClick={scrollToTop} />
          <Typography variant="body2" sx={{ mt: 1.5, maxWidth: 320, color: 'text.secondary' }}>
            {APP.DESCRIPTION}
          </Typography>
          {APP.EMAIL && (
            <Link href={`mailto:${APP.EMAIL}`} {...linkProps} sx={{ mt: 1, display: 'inline-block' }}>
              {APP.EMAIL}
            </Link>
          )}
        </Box>

        <Box component="nav" aria-label="Footer" sx={{ gap: 1.25, display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
          {Object.values(LANDING_SECTIONS).map(({ id, label }) => (
            <Link key={id} href={`#${id}`} {...linkProps}>
              {label}
            </Link>
          ))}
        </Box>

        <Box sx={{ gap: 1.25, display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
          <Link component={RouterLink} href={paths.auth.jwt.signIn} {...linkProps}>
            Sign in
          </Link>
        </Box>

        <Typography variant="caption" sx={{ gridColumn: '1 / -1', color: 'text.secondary' }}>
          © {new Date().getFullYear()} {APP.NAME}
        </Typography>
      </Container>
    </Box>
  );
}
