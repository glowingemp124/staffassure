import { useRef, useState } from 'react';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { CALL_OUT_REASONS, OTHER_CALL_OUT_REASON } from 'src/constants/workforce';

/** Reports the final reason: the chosen option, or the typed text when it is "Other". */
export function CallOutReasonField({ label = 'Reason', value, onChange }) {
  const customRef = useRef(null);
  const [option, setOption] = useState(CALL_OUT_REASONS[0]);

  const handleSelect = (event) => {
    setOption(event.target.value);
    onChange(event.target.value === OTHER_CALL_OUT_REASON ? '' : event.target.value);
  };

  return (
    <Stack spacing={2}>
      <TextField select fullWidth label={label} value={option} onChange={handleSelect} SelectProps={{ MenuProps: { TransitionProps: { onExited: () => customRef.current?.focus() } } }}>
        {CALL_OUT_REASONS.map((item) => (
          <MenuItem key={item} value={item}>
            {item}
          </MenuItem>
        ))}
      </TextField>
      {option === OTHER_CALL_OUT_REASON && (
        <TextField fullWidth inputRef={customRef} label="Enter reason" value={value} inputProps={{ maxLength: 120 }} onChange={(event) => onChange(event.target.value)} />
      )}
    </Stack>
  );
}
