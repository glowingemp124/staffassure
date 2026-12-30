import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';

import { CARE_TYPE_OPTIONS } from 'src/constants/facility';

import { Field } from 'src/components/hook-form';

export function FacilityDetailsStep({ isLocked }) {
  return (
    <Box sx={{ rowGap: { xs: 2, sm: 3 }, columnGap: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
      <Field.Text name="name" label="Facility name" />
      <Field.Select name="careType" label="Care type" disabled={isLocked}>
        {CARE_TYPE_OPTIONS.map(({ value, label }) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </Field.Select>
      <Field.Text name="address" label="Street address, city and state" sx={{ gridColumn: '1 / -1' }} />
      <Field.Text name="email" label="Office email" type="email" />
      <Field.Phone name="phone" label="Phone" />
    </Box>
  );
}
