import { useState } from 'react';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { useDecideRequestMutation, useFinalizeOvertimeMutation } from 'src/store/api/facility-admin-api';
import { REQUEST_TYPES, REQUEST_STATUS, REQUEST_TYPE_LABELS, REQUEST_STATUS_OPTIONS } from 'src/constants/workforce';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';
import { StatusLabel } from 'src/components/status-label';

import { useFacilityAccess } from 'src/auth/hooks';

const APPROVAL_EFFECT = {
  [REQUEST_TYPES.PICKUP]: 'Approving adds this person to the shift as a draft.',
  [REQUEST_TYPES.PTO]: 'Approving opens the shift so you can find cover.',
  [REQUEST_TYPES.OVERTIME]: 'Approving lets the Facility Admin publish this shift.',
  [REQUEST_TYPES.SWAP]: 'Both people qualify. Approving swaps them as two drafts.',
};

export function RequestDialog({ request, onClose }) {
  const { canManage, canDecideRequests, canDecideOvertime } = useFacilityAccess();
  const [note, setNote] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [decide, { isLoading: isDeciding }] = useDecideRequestMutation();
  const [finalize, { isLoading: isFinalizing }] = useFinalizeOvertimeMutation();

  const { _id, type, status, staffName, partnerName, shift, otherShift, weekHours, nextWeekHours, reason, issue } = request;
  const isOvertime = type === REQUEST_TYPES.OVERTIME;
  const isPending = status === REQUEST_STATUS.PENDING;
  const canDecide = isPending && (isOvertime ? canDecideOvertime : canDecideRequests);
  const isApprovedOvertime = isOvertime && status === REQUEST_STATUS.APPROVED;
  const canFinalize = canManage && isApprovedOvertime;

  const save = async (mutation, message) => {
    try {
      await mutation.unwrap();
      toast.success(message);
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleDecide = (isApproved) => {
    setIsApproving(isApproved);
    save(decide({ id: _id, isApproved, note }), isApproved ? 'Request approved' : 'Request declined');
  };

  const getMessage = () => {
    if (issue) return { severity: 'warning', text: issue };
    if (canDecide) return { severity: 'info', text: APPROVAL_EFFECT[type] };
    if (isOvertime && isPending) return { severity: 'info', text: 'Only the Facility Director can decide overtime.' };
    if (canFinalize) return { severity: 'success', text: 'The director approved this. Publish it to put it on the schedule.' };
    if (isApprovedOvertime) return { severity: 'success', text: 'Approved. The Facility Admin can now publish it.' };
    return null;
  };

  const message = getMessage();

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <DialogTitle sx={{ pb: 1 }}>{REQUEST_TYPE_LABELS[type]} request</DialogTitle>
      <DialogContent>
        <InfoRow label="Status" value={<StatusLabel status={status} options={REQUEST_STATUS_OPTIONS} />} />
        <InfoRow label="Employee" value={staffName} />
        {shift && <InfoRow label="Shift" value={formatShiftDate(shift)} />}
        {shift && <InfoRow label="Position" value={formatShiftPlace(shift)} />}
        {partnerName && <InfoRow label="Swap with" value={partnerName} />}
        {otherShift && <InfoRow label="For" value={`${otherShift.name} shift, ${formatShiftPlace(otherShift)}`} />}
        {weekHours !== undefined && <InfoRow label="Hours that week" value={nextWeekHours ? `${weekHours}h to ${nextWeekHours}h` : `${weekHours}h`} />}
        {reason && <InfoRow label="Reason" value={reason} />}
        {request.note && <InfoRow label="Decision note" value={request.note} />}

        {message && (
          <Alert severity={message.severity} sx={{ mt: 2 }}>
            {message.text}
          </Alert>
        )}
        {canDecide && <TextField fullWidth label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} sx={{ mt: 2 }} />}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" variant={canDecide ? 'text' : 'outlined'} onClick={onClose} sx={{ mr: canDecide ? 'auto' : 0 }}>
          Close
        </Button>
        {canDecide && (
          <>
            <LoadingButton variant="outlined" color="error" loading={isDeciding && !isApproving} disabled={isDeciding} onClick={() => handleDecide(false)}>
              Decline
            </LoadingButton>
            <LoadingButton variant="contained" color="primary" loading={isDeciding && isApproving} disabled={isDeciding || !!issue} onClick={() => handleDecide(true)}>
              Approve
            </LoadingButton>
          </>
        )}
        {canFinalize && (
          <LoadingButton variant="contained" color="primary" loading={isFinalizing} disabled={!!issue} onClick={() => save(finalize(_id), 'Overtime published')}>
            Publish overtime
          </LoadingButton>
        )}
      </DialogActions>
    </Dialog>
  );
}
