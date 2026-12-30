import { useState } from 'react';

import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { formatShiftDate } from 'src/utils/workforce';
import { handleApiError } from 'src/utils/errorHandler';

import { useRequestTimeOffMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

export function TimeOffDialog({ staffId, item, onClose }) {
  const [reason, setReason] = useState('');
  const [requestTimeOff, { isLoading }] = useRequestTimeOffMutation();

  const handleSubmit = async () => {
    try {
      await requestTimeOff({ id: staffId, slotId: item.id, reason }).unwrap();
      toast.success('Request sent');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="Request time off"
      content={
        <>
          {formatShiftDate(item.shift)}
          <TextField fullWidth label="Reason (optional)" value={reason} onChange={(event) => setReason(event.target.value)} sx={{ mt: 2 }} />
        </>
      }
      action={
        <LoadingButton variant="contained" color="primary" loading={isLoading} onClick={handleSubmit}>
          Send request
        </LoadingButton>
      }
    />
  );
}
