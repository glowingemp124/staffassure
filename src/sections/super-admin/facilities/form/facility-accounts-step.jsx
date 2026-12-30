import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ROLES, ROLE_LABELS, FACILITY_ROLES } from 'src/constants/roles';

import { Field } from 'src/components/hook-form';

export function FacilityAccountsStep() {
  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      {FACILITY_ROLES.map((role, index) => (
        <div key={role}>
          <Typography variant="subtitle1" sx={{ mb: { xs: 1.5, sm: 2 } }}>
            {ROLE_LABELS[role]}
            {role !== ROLES.FACILITY_ADMIN && ' (optional)'}
          </Typography>
          <Box sx={{ gap: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <Field.Text name={`accounts.${index}.name`} label="Full name" />
            <Field.Text name={`accounts.${index}.email`} label="Work email" type="email" />
          </Box>
        </div>
      ))}

      <Alert severity="info">Each account needs its own email. Changing an email replaces the previous account and sends a new invitation.</Alert>
    </Stack>
  );
}
