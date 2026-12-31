import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { getQualification } from 'src/utils/workforce';


export function StaffSelect({ options, value, onChange, sx }) {
  return (
    <TextField select size="small" label="Employee" value={value} onChange={(event) => onChange(event.target.value)} sx={{ minWidth: 240, ...sx }}>
      {options.map(({ _id, name, role, customQualification }) => (
        <MenuItem key={_id} value={_id}>
          {name}, {getQualification({ role, customQualification })}
        </MenuItem>
      ))}
    </TextField>
  );
}
