import { forwardRef } from 'react';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

import { APP } from 'src/constants/app';
import { CONFIG } from 'src/config-global';
import { stylesMode } from 'src/theme/styles';

import { logoClasses } from './classes';

/** Client artwork. Never recolour, stretch or retype it. */
const WORDMARK = { light: 'logo.svg', dark: 'logo-reversed.svg', ratio: '1060 / 229', height: { xs: 32, sm: 38 } };
const SYMBOL = { light: 'symbol.svg', dark: 'symbol-white.svg', ratio: '1', height: 40 };

const renderArtwork = ({ ratio, height, ...files }, { size, onDark }) =>
  (onDark ? ['dark'] : ['light', 'dark']).map((mode) => (
    <Box
      key={mode}
      component="img"
      alt=""
      src={`${CONFIG.site.basePath}/brand/${files[mode]}`}
      sx={{
        width: 'auto',
        maxWidth: 'none',
        aspectRatio: ratio,
        height: size ?? height,
        display: onDark || mode === 'light' ? 'block' : 'none',
        [stylesMode.dark]: { display: mode === 'dark' ? 'block' : 'none' },
      }}
    />
  ));

/** `isSingle` shows only the symbol. `onDark` is for surfaces that stay dark in light mode. `compactBelow` switches to it under that screen width in pixels. */
export const Logo = forwardRef(({ isSingle = false, onDark = false, size, compactBelow, disableLink = false, className, href = '/', sx, ...other }, ref) => {
  const compactQuery = `@media (max-width: ${compactBelow - 0.05}px)`;

  return (
    <Box
      ref={ref}
      component={RouterLink}
      href={href}
      className={logoClasses.root.concat(className ? ` ${className}` : '')}
      aria-label={APP.NAME}
      sx={{ flexShrink: 0, display: 'inline-flex', ...(disableLink && { pointerEvents: 'none' }), ...sx }}
      {...other}
    >
      {isSingle ? (
        renderArtwork(SYMBOL, { size, onDark })
      ) : (
        <>
          <Box component="span" sx={compactBelow && { [compactQuery]: { display: 'none' } }}>
            {renderArtwork(WORDMARK, { size, onDark })}
          </Box>
          {compactBelow && (
            <Box component="span" sx={{ display: 'none', [compactQuery]: { display: 'block' } }}>
              {renderArtwork(SYMBOL, { onDark })}
            </Box>
          )}
        </>
      )}
    </Box>
  );
});
