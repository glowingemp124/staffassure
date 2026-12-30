import { useState } from 'react';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { handleApiError } from 'src/utils/errorHandler';

import { useUpdateTimeOffRulesMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';

const RULES = [
  { name: 'ptoCountsTowardLimit', label: 'Time off counts toward weekly hours' },
  { name: 'prnEligibleForPto', label: 'PRN staff can request time off' },
];

export function TimeOffRulesForm({ staffing }) {
  const [rules, setRules] = useState({ ptoCountsTowardLimit: staffing.ptoCountsTowardLimit, prnEligibleForPto: staffing.prnEligibleForPto });
  const [updateRules, { isLoading }] = useUpdateTimeOffRulesMutation();

  const handleSave = async () => {
    try {
      await updateRules(rules).unwrap();
      toast.success('Facility settings updated');
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Stack spacing={2} sx={{ mt: 3 }}>
      {RULES.map(({ name, label }) => (
        <TextField key={name} select label={label} value={rules[name] ? 'yes' : 'no'} onChange={(event) => setRules({ ...rules, [name]: event.target.value === 'yes' })}>
          <MenuItem value="no">No</MenuItem>
          <MenuItem value="yes">Yes</MenuItem>
        </TextField>
      ))}
      <LoadingButton variant="contained" color="primary" loading={isLoading} onClick={handleSave} sx={{ alignSelf: 'flex-start' }}>
        Save settings
      </LoadingButton>
    </Stack>
  );
}
