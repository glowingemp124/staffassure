import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { APP } from 'src/constants/app';
import { varAlpha } from 'src/theme/styles';

import { DialPattern } from './dial-pattern';
import { CoverageScene } from './coverage-scene';

export function BrandPanel({ sx }) {
  return (
    <Box
      component="aside"
      sx={{
        p: { lg: 5, xl: 8 },
        borderRadius: 3,
        overflow: 'hidden',
        position: 'relative',
        alignItems: 'center',
        color: 'common.white',
        justifyContent: 'center',
        backgroundImage: (theme) => `linear-gradient(150deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.primary.dark})`,
        ...sx,
      }}
    >
      <DialPattern />

      <Box sx={{ width: 1, maxWidth: 600, position: 'relative' }}>
        <Typography variant="h2" component="p" sx={{ textWrap: 'balance', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
          Know every shift is covered.
        </Typography>
        <Typography sx={{ mt: 2, mb: 5, maxWidth: 440, color: (theme) => varAlpha(theme.vars.palette.common.whiteChannel, 0.84) }}>{APP.DESCRIPTION}</Typography>
        <CoverageScene />
      </Box>
    </Box>
  );
}
