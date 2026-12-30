import Avatar from '@mui/material/Avatar';

import { varAlpha } from 'src/theme/styles';

const getInitials = (name) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

export function InitialsAvatar({ name, sx }) {
  return (
    <Avatar
      aria-hidden
      sx={{
        width: { xs: 36, sm: 40 },
        height: { xs: 36, sm: 40 },
        color: 'text.primary',
        typography: 'subtitle2',
        bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
        ...sx,
      }}
    >
      {getInitials(name)}
    </Avatar>
  );
}
