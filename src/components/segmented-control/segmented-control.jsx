import { useId } from 'react';
import { m } from 'framer-motion';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';

import { stylesMode } from 'src/theme/styles';

export function SegmentedControl({ options, value, onChange, label }) {
  const thumbId = useId();

  return (
    <Box role="group" aria-label={label} sx={{ p: 0.5, display: 'inline-flex', borderRadius: 5, bgcolor: 'background.neutral' }}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <ButtonBase
            key={option.value}
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            sx={{
              px: 1.75,
              height: 32,
              borderRadius: 4,
              position: 'relative',
              typography: 'subtitle2',
              color: isSelected ? 'text.primary' : 'text.secondary',
              transition: (theme) => theme.transitions.create('color'),
              '&:hover': { color: 'text.primary' },
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            {isSelected && (
              <Box
                component={m.span}
                layoutId={thumbId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                sx={{
                  inset: 0,
                  borderRadius: 4,
                  position: 'absolute',
                  bgcolor: 'background.paper',
                  boxShadow: (theme) => theme.customShadows.z1,
                  [stylesMode.dark]: { bgcolor: 'grey.700' },
                }}
              />
            )}
            <Box component="span" sx={{ position: 'relative' }}>
              {option.label}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
