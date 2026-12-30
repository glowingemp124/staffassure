import { useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ROLE_LABELS } from 'src/constants/roles';

import { InfoRow } from 'src/components/info-row';

import { FacilityContactInfo } from '../facility-contact-info';
import { FacilityStaffingSummary } from '../facility-staffing-summary';

export function FacilityReviewStep() {
  const facility = useFormContext().getValues();

  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <Box sx={{ gap: 4, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Stack spacing={{ xs: 2, sm: 3 }}>
          <div>
            <Typography variant="subtitle1">{facility.name}</Typography>
            <FacilityContactInfo facility={facility} />
          </div>
          <div>
            <Typography variant="subtitle1">Accounts</Typography>
            {facility.accounts
              .filter((account) => account.email)
              .map(({ role, name, email }) => (
                <InfoRow key={role} label={ROLE_LABELS[role]} value={`${name} · ${email}`} />
              ))}
          </div>
        </Stack>
        <FacilityStaffingSummary facility={facility} />
      </Box>
      <Alert severity="info">Only new or changed accounts receive an invitation.</Alert>
    </Stack>
  );
}
