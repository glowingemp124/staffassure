import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { formatPhone } from 'src/utils/phone';

import { APP } from 'src/constants/app';
import { varAlpha } from 'src/theme/styles';
import { selectUser } from 'src/store/slices/userSlice';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';

import { useHomePath } from 'src/auth/hooks';

import { FooterWave } from './footer-wave';
import { scrollToTop, LANDING_SECTIONS } from './sections';

const softWhite = (opacity) => (theme) => varAlpha(theme.vars.palette.common.whiteChannel, opacity);

const SECTION_LINKS = Object.values(LANDING_SECTIONS).map(({ id, label }) => ({ label, href: `#${id}` }));

const ACCOUNT_LINKS = [
  { label: 'Sign in', href: paths.auth.jwt.signIn, component: RouterLink },
  { label: 'Forgot password', href: paths.auth.jwt.forgetPassword, component: RouterLink },
];

const CONTACT_LINKS = [
  { label: APP.EMAIL, href: `mailto:${APP.EMAIL}` },
  { label: APP.PHONE && formatPhone(APP.PHONE), href: `tel:${APP.PHONE}` },
].filter(({ label }) => label);

function FooterLinks({ title, links }) {
  return (
    <Box component="nav" aria-label={title}>
      <Typography variant="subtitle2" component="h2" sx={{ mb: { xs: 1.5, sm: 2 } }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ gap: 1.25, display: 'grid', justifyItems: 'start' }}>
        {links.map(({ label, ...link }) => (
          <li key={label}>
            <Link
              {...link}
              variant="body2"
              underline="none"
              sx={{
                color: softWhite(0.72),
                backgroundSize: '0 1px',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0 100%',
                backgroundImage: (theme) => `linear-gradient(${theme.vars.palette.secondary.main}, ${theme.vars.palette.secondary.main})`,
                transition: (theme) => theme.transitions.create(['color', 'background-size']),
                '&:hover, &:focus-visible': { color: 'common.white', backgroundSize: '100% 1px' },
              }}
            >
              {label}
            </Link>
          </li>
        ))}
      </Box>
    </Box>
  );
}

export function LandingFooter() {
  const homePath = useHomePath();
  const isSignedIn = !!useSelector(selectUser);
  const accountLinks = isSignedIn ? [{ label: 'Go to dashboard', href: homePath, component: RouterLink }] : ACCOUNT_LINKS;

  return (
    <Box component="footer" sx={{ overflow: 'hidden' }}>
      <FooterWave />

      <Box sx={{ color: 'common.white', bgcolor: 'grey.800' }}>
        <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 2.5, md: 3 } }}>
          <Box sx={{ rowGap: 4, columnGap: { xs: 3, md: 8 }, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: `minmax(0, 1fr) repeat(${CONTACT_LINKS.length ? 3 : 2}, auto)` } }}>
            <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
              <Logo onDark href="/" onClick={scrollToTop} size={{ xs: 44, md: 56 }} sx={{ ml: -0.5 }} />
              <Typography sx={{ mt: 2, maxWidth: 360, color: softWhite(0.72) }}>{APP.DESCRIPTION}</Typography>
            </Box>

            <FooterLinks title="Explore" links={SECTION_LINKS} />
            <FooterLinks title="Your account" links={accountLinks} />
            {!!CONTACT_LINKS.length && <FooterLinks title="Contact" links={CONTACT_LINKS} />}
          </Box>

          <Box
            sx={{
              gap: 2,
              display: 'flex',
              alignItems: 'center',
              borderTop: '1px solid',
              mt: { xs: 4, md: 6 },
              pt: { xs: 2, md: 2.5 },
              borderColor: softWhite(0.12),
              justifyContent: 'space-between',
            }}
          >
            <Typography variant="caption" sx={{ color: softWhite(0.72) }}>
              © {new Date().getFullYear()} {APP.NAME}
            </Typography>
            <Button size="small" color="inherit" endIcon={<Iconify icon="solar:arrow-up-linear" width={16} />} onClick={scrollToTop}>
              Back to top
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
