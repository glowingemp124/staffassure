import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';

import { varAlpha } from 'src/theme/styles';

import { SLOT_COLORS, getSlotContent } from './slot-content';

export function SlotButton({ slot, onClick }) {
  const { title, detail } = getSlotContent(slot);
  const color = SLOT_COLORS[slot.status];

  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        px: 1,
        width: 1,
        height: 48,
        display: 'block',
        textAlign: 'left',
        borderRadius: 1,
        border: '1px solid',
        opacity: slot.isPast ? 0.64 : 1,
        borderColor: (theme) => (color ? varAlpha(theme.vars.palette[color].mainChannel, 0.4) : theme.vars.palette.divider),
        bgcolor: (theme) => (color ? varAlpha(theme.vars.palette[color].mainChannel, 0.1) : 'transparent'),
        transition: (theme) => theme.transitions.create(['background-color', 'border-color']),
        '&:hover': {
          borderColor: `${color ?? 'primary'}.main`,
          bgcolor: (theme) => varAlpha(theme.vars.palette[color ?? 'primary'].mainChannel, color ? 0.18 : 0.06),
        },
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
        '& > span': { display: 'block', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' },
      }}
    >
      <Box component="span" sx={{ typography: 'subtitle2', fontSize: 13, lineHeight: '18px' }}>
        {title}
      </Box>
      <Box component="span" sx={{ typography: 'caption', lineHeight: '16px', color: 'text.secondary' }}>
        {detail}
      </Box>
    </ButtonBase>
  );
}
