import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { STAFF_ROLE_LABELS } from 'src/constants/workforce';

export function StaffSelect({ options, value, onChange, sx }) {
  return (
    <TextField select size="small" label="Employee" value={value} onChange={(event) => onChange(event.target.value)} sx={{ minWidth: 240, ...sx }}>
      {options.map(({ _id, name, role }) => (
        <MenuItem key={_id} value={_id}>
          {name}, {STAFF_ROLE_LABELS[role]}
        </MenuItem>
      ))}
    </TextField>
  );
}
