import { MotionConfig } from 'framer-motion';

import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';

import { LandingHeader } from './header';
import { LandingFooter } from './footer';

const smoothScroll = <GlobalStyles styles={{ '@media (prefers-reduced-motion: no-preference)': { html: { scrollBehavior: 'smooth' } } }} />;

export function LandingLayout({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      {smoothScroll}
      <LandingHeader />
      <Box component="main">{children}</Box>
      <LandingFooter />
    </MotionConfig>
  );
}
