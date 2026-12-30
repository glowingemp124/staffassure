import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { IconTile } from 'src/components/icon-tile';

const RESET_STEPS = 3;

export function AuthFormHead({ icon, step, title, description }) {
  return (
    <Box sx={{ mb: { xs: 2.5, sm: 4 } }}>
      {step && (
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: { xs: 2.5, sm: 4 } }}>
          {Array.from({ length: RESET_STEPS }, (_, index) => (
            <Box key={index} sx={{ height: 4, flexGrow: 1, borderRadius: 1, bgcolor: index < step ? 'primary.main' : 'action.disabledBackground' }} />
          ))}
          <Typography variant="caption" sx={{ pl: 1, color: 'text.secondary', whiteSpace: 'nowrap' }}>
            Step {step} of {RESET_STEPS}
          </Typography>
        </Stack>
      )}
      {icon && <IconTile icon={icon} sx={{ mb: { xs: 2, sm: 2.5 }, width: { xs: 40, sm: 48 }, height: { xs: 40, sm: 48 } }} />}
      <Typography variant="h3" component="h1" sx={{ lineHeight: 1.25 }}>
        {title}
      </Typography>
      {description && <Typography sx={{ mt: { xs: 0.5, sm: 1 }, color: 'text.secondary', overflowWrap: 'anywhere' }}>{description}</Typography>}
    </Box>
  );
}
