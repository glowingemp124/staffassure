import Box from '@mui/material/Box';

import { varAlpha, stylesMode } from 'src/theme/styles';

import { Iconify } from 'src/components/iconify';

export function IconTile({ icon, sx }) {
  return (
    <Box
      sx={{
        width: { xs: 36, sm: 40 },
        height: { xs: 36, sm: 40 },
        flexShrink: 0,
        display: 'grid',
        borderRadius: 1.5,
        placeItems: 'center',
        color: 'primary.main',
        bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.12),
        [stylesMode.dark]: { color: 'primary.light' },
        ...sx,
      }}
    >
      <Iconify icon={icon} width={22} />
    </Box>
  );
}
