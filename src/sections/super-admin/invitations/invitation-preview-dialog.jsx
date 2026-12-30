import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import LoadingButton from '@mui/lab/LoadingButton';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { fDateTime } from 'src/utils/format-time';

import { APP } from 'src/constants/app';
import { ROLE_LABELS } from 'src/constants/roles';

import { InfoRow } from 'src/components/info-row';

export function InvitationPreviewDialog({ invitation, isResending, onResend, onClose }) {
  return (
    <Dialog fullWidth maxWidth="xs" open={!!invitation} onClose={onClose}>
      {invitation && (
        <>
          <DialogTitle>Invitation preview</DialogTitle>

          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Hello {invitation.name}, you have been invited to join <strong>{invitation.facilityName}</strong> on {APP.NAME} as {ROLE_LABELS[invitation.role]}.
            </Typography>
            <InfoRow label="To" value={invitation.email} />
            <InfoRow label="Last sent" value={fDateTime(invitation.lastSentAt)} />
            <InfoRow label="Times resent" value={invitation.resendCount} />
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" color="inherit" onClick={onClose}>
              Close
            </Button>
            <LoadingButton variant="contained" color="primary" loading={isResending} onClick={() => onResend(invitation)}>
              Resend email
            </LoadingButton>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
