import { Controller, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import FormHelperText from '@mui/material/FormHelperText';

import { varAlpha } from 'src/theme/styles';

/** A row of buttons for picking any number of short options. The value is an array in option order. */
export function RHFToggleGroup({ name, label, options, helperText, sx }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const toggle = (value) =>
          field.onChange(options.map((option) => option.value).filter((item) => (item === value ? !field.value.includes(item) : field.value.includes(item))));

        return (
          <Box role="group" aria-label={label} sx={sx}>
            <Typography variant="caption" component="p" sx={{ mb: 0.75, fontWeight: 600, color: error ? 'error.main' : 'text.secondary' }}>
              {label}
            </Typography>
            <Box sx={{ gap: { xs: 0.5, sm: 1 }, display: 'grid', gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
              {options.map((option, index) => (
                <ToggleButton
                  key={option.value}
                  ref={index === 0 ? field.ref : undefined}
                  value={option.value}
                  color="primary"
                  selected={field.value.includes(option.value)}
                  aria-label={option.ariaLabel}
                  onChange={(_, value) => toggle(value)}
                  sx={{
                    px: 0,
                    height: { xs: 36, sm: 40 },
                    typography: { xs: 'caption', sm: 'body2' },
                    borderRadius: 1,
                    borderColor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.24),
                    '&.Mui-selected': { fontWeight: 600, borderColor: 'primary.main' },
                  }}
                >
                  {option.label}
                </ToggleButton>
              ))}
            </Box>
            {(error || helperText) && <FormHelperText error={!!error}>{error?.message ?? helperText}</FormHelperText>}
          </Box>
        );
      }}
    />
  );
}
