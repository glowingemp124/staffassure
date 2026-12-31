import { useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { RouterLink } from 'src/routes/components';

import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { useRecordCallOutMutation, useRemoveAssignmentMutation } from 'src/store/api/facility-admin-api';
import { SLOT_STATUS, REQUEST_STATUS, CALL_OUT_REASONS, SLOT_STATUS_OPTIONS, EMPLOYMENT_TYPE_LABELS } from 'src/constants/workforce';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';
import { StatusLabel } from 'src/components/status-label';

import { useFacilityAccess } from 'src/auth/hooks';

import { CoverPicker } from './cover-picker';
import { AvailableStaff } from './available-staff';

const STEPS = { DETAILS: 'details', COVER: 'cover', CALL_OUT: 'callOut', REMOVE: 'remove' };

const needsCover = ({ staff, overtime, isPast }) => !staff && !overtime && !isPast;

export function PositionDialog({ slot, onClose }) {
  const { paths, canManage, canDecideOvertime } = useFacilityAccess();
  const [step, setStep] = useState(canManage && needsCover(slot) ? STEPS.COVER : STEPS.DETAILS);
  const [reason, setReason] = useState(CALL_OUT_REASONS[0]);
  const [recordCallOut, { isLoading: isRecording }] = useRecordCallOutMutation();
  const [removeAssignment, { isLoading: isRemoving }] = useRemoveAssignmentMutation();

  const { shift, staff, callOut, overtime, status, isPast } = slot;

  const save = async (request, message) => {
    try {
      await request.unwrap();
      toast.success(message);
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const summary = (
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {formatShiftDate(shift)}, {shift.time}
      </Typography>
      {callOut && (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          {callOut.name} called out: {callOut.reason.toLowerCase()}
        </Alert>
      )}
    </Box>
  );

  const getOvertimeMessage = () => {
    if (overtime.status !== REQUEST_STATUS.APPROVED) return canDecideOvertime ? 'Waiting for your decision.' : 'Waiting for the Facility Director to decide.';
    return canManage ? 'The director approved this overtime. Publish it from Overtime.' : 'This overtime is approved. The Facility Admin still has to publish it.';
  };

  const renderDetails = () => (
    <>
      <DialogContent>
        {summary}
        <InfoRow label="Status" value={<StatusLabel status={status} options={SLOT_STATUS_OPTIONS} />} />
        {staff && <InfoRow label="Assigned to" value={staff.name} />}
        {staff && <InfoRow label="Employment" value={EMPLOYMENT_TYPE_LABELS[staff.employmentType]} />}
        {staff && <InfoRow label="Hours that week" value={`${staff.weekHours}h`} />}
        {overtime && <InfoRow label="Proposed" value={overtime.name} />}
        {overtime && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {getOvertimeMessage()}
          </Alert>
        )}
        {isPast && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Past shifts can’t be changed.
          </Alert>
        )}
        {!canManage && needsCover(slot) && <AvailableStaff slotId={slot.id} />}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', rowGap: 1 }}>
        {canManage && staff && !isPast ? (
          <>
            <Button color="error" onClick={() => setStep(STEPS.REMOVE)} sx={{ mr: 'auto' }}>
              Remove
            </Button>
            {status === SLOT_STATUS.PUBLISHED && (
              <Button variant="outlined" color="inherit" onClick={() => setStep(STEPS.CALL_OUT)}>
                Call-out
              </Button>
            )}
            <Button variant="contained" color="primary" onClick={() => setStep(STEPS.COVER)}>
              Change
            </Button>
          </>
        ) : (
          <>
            <Button variant="outlined" color="inherit" onClick={onClose}>
              Close
            </Button>
            {overtime && paths.overtime && (
              <Button component={RouterLink} href={paths.overtime} variant="contained" color="primary">
                View overtime
              </Button>
            )}
          </>
        )}
      </DialogActions>
    </>
  );

  const renderConfirm = ({ content, label, isLoading, onConfirm }) => (
    <>
      <DialogContent>
        {summary}
        {content}
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={() => setStep(STEPS.DETAILS)}>
          Back
        </Button>
        <LoadingButton variant="contained" color="error" loading={isLoading} onClick={onConfirm}>
          {label}
        </LoadingButton>
      </DialogActions>
    </>
  );

  const renderCallOut = () =>
    renderConfirm({
      label: 'Record call-out',
      isLoading: isRecording,
      onConfirm: () => save(recordCallOut({ id: slot.id, reason }), 'Call-out recorded. The position is now open.'),
      content: (
        <TextField select fullWidth label={`Reason for ${staff.name}`} value={reason} onChange={(event) => setReason(event.target.value)} sx={{ mt: 1 }}>
          {CALL_OUT_REASONS.map((item) => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>
      ),
    });

  const renderRemove = () =>
    renderConfirm({
      label: 'Remove assignment',
      isLoading: isRemoving,
      onConfirm: () => save(removeAssignment(slot.id), 'Assignment removed. The position is now open.'),
      content: <Typography variant="body2">{staff.name} will be taken off this shift and the position will be open right away.</Typography>,
    });

  const renderStep = {
    [STEPS.DETAILS]: renderDetails,
    [STEPS.CALL_OUT]: renderCallOut,
    [STEPS.REMOVE]: renderRemove,
    [STEPS.COVER]: () => <CoverPicker slot={slot} summary={summary} onBack={staff ? () => setStep(STEPS.DETAILS) : onClose} onDone={onClose} />,
  };

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <DialogTitle sx={{ pb: 0.5 }}>{formatShiftPlace(shift)}</DialogTitle>
      {renderStep[step]()}
    </Dialog>
  );
}
