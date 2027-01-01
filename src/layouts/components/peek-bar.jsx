import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { ROLE_LABELS } from 'src/constants/roles';
import { exitPeek, selectUser } from 'src/store/slices/userSlice';

import { Iconify } from 'src/components/iconify';

/** Slim reminder above the header while an admin looks around a facility. */
export function PeekBar() {
  const dispatch = useDispatch();
  const { role, facility } = useSelector(selectUser);

  return (
    <Stack
      role="status"
      direction="row"
      alignItems="center"
      justifyContent="center"
      spacing={1}
      sx={{ px: 2, height: 36, color: 'primary.contrastText', bgcolor: 'primary.main', '@media print': { display: 'none' } }}
    >
      <Iconify icon="solar:eye-bold" width={18} sx={{ flexShrink: 0 }} />
      <Typography variant="body2" noWrap>
        <strong>Peek mode:</strong> {facility.name}
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
          {' '}
          as {ROLE_LABELS[role]}
        </Box>
      </Typography>
      <Button size="small" color="inherit" variant="outlined" onClick={() => dispatch(exitPeek())} sx={{ py: 0, height: 24, minHeight: 24, flexShrink: 0 }}>
        Exit
      </Button>
    </Stack>
  );
}
