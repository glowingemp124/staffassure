import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { DASHBOARD_PERIOD_OPTIONS } from 'src/constants/dashboard';

export function PeriodSelect({ value, onChange }) {
  return (
    <TextField
      select
      size="small"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      SelectProps={{ SelectDisplayProps: { 'aria-label': 'Reporting period' } }}
      sx={{ minWidth: { xs: 140, sm: 168 }, borderRadius: 1, bgcolor: 'background.paper', flexGrow: { xs: 1, sm: 0 } }}
    >
      {DASHBOARD_PERIOD_OPTIONS.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
