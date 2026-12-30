import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { APP } from 'src/constants/app';

import { logoClasses } from './classes';

export const Logo = forwardRef(({ isSingle = false, size = 34, disableLink = false, className, href = '/', sx, ...other }, ref) => (
  <Box
    ref={ref}
    component={RouterLink}
    href={href}
    className={logoClasses.root.concat(className ? ` ${className}` : '')}
    aria-label={APP.NAME}
    sx={{
      gap: 1.25,
      flexShrink: 0,
      color: 'inherit',
      alignItems: 'center',
      display: 'inline-flex',
      textDecoration: 'none',
      ...(disableLink && { pointerEvents: 'none' }),
      ...sx,
    }}
    {...other}
  >
    <Box component="svg" viewBox="0 0 40 40" fill="none" aria-hidden sx={{ width: size, height: size, flexShrink: 0 }}>
      <Box component="path" d="M20 2 35 7.5V19c0 9.4-6.2 16-15 19C11.2 35 5 28.4 5 19V7.5Z" sx={{ fill: (theme) => theme.vars.palette.primary.main }} />
      <path d="M12.5 14.5h15" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
      <path d="m12.5 22.5 5 5 10-10" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </Box>

    {!isSingle && (
      <Typography component="span" variant="h6" noWrap sx={{ letterSpacing: '-0.01em' }}>
        {APP.NAME}
      </Typography>
    )}
  </Box>
));
