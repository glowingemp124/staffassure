import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { useBoolean } from 'src/hooks/use-boolean';

import { Iconify } from 'src/components/iconify';

import { RHFTextField } from './rhf-text-field';

export function RHFPasswordField({ autoComplete = 'current-password', ...other }) {
  const visible = useBoolean();

  return (
    <RHFTextField
      type={visible.value ? 'text' : 'password'}
      inputProps={{ autoComplete }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={visible.onToggle} edge="end" aria-label={visible.value ? 'Hide password' : 'Show password'}>
              <Iconify icon={visible.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
            </IconButton>
          </InputAdornment>
        ),
      }}
      {...other}
    />
  );
}
