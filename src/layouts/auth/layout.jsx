import { Suspense } from 'react';
import { m, MotionConfig } from 'framer-motion';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { usePathname } from 'src/routes/hooks';

import { APP } from 'src/constants/app';
import { stylesMode } from 'src/theme/styles';

import { Logo } from 'src/components/logo';
import { EASE } from 'src/components/animate/ease';

import { BrandPanel } from './brand-panel';
import { ThemeToggle } from '../components/theme-toggle';

const formFallback = (
  <Box sx={{ height: 320, display: 'grid', placeItems: 'center' }}>
    <CircularProgress aria-label="Loading" />
  </Box>
);

export function AuthLayout({ children }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <Box
        sx={{
          p: { lg: 2 },
          width: 1,
          display: 'grid',
          minHeight: '100dvh',
          bgcolor: 'background.neutral',
          [stylesMode.dark]: { bgcolor: 'background.default' },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.1fr) minmax(0, 1fr)' },
        }}
      >
        <BrandPanel sx={{ display: { xs: 'none', lg: 'flex' } }} />

        <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', px: { xs: 2, sm: 5 }, py: { xs: 2, sm: 3 } }}>
          <Box component="header" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Logo />
            <ThemeToggle />
          </Box>

          <Box component="main" sx={{ py: 4, flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card
              component={m.div}
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              sx={{ width: 1, maxWidth: 480, borderRadius: { xs: 2, sm: 3 }, p: { xs: 2.5, sm: 5 } }}
            >
              <Suspense fallback={formFallback}>{children}</Suspense>
            </Card>
          </Box>

          <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            © {new Date().getFullYear()} {APP.NAME}
            {APP.EMAIL && ` · ${APP.EMAIL}`}
          </Typography>
        </Box>
      </Box>
    </MotionConfig>
  );
}
