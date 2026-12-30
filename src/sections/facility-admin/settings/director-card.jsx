import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';

import { handleApiError } from 'src/utils/errorHandler';

import { INVITATION_STATUS, INVITATION_STATUS_OPTIONS } from 'src/constants/facility';
import { useResendDirectorInvitationMutation } from 'src/store/api/facility-admin-api';

import { InvitationPreviewDialog } from 'src/sections/super-admin/invitations/invitation-preview-dialog';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { StatusLabel } from 'src/components/status-label';

import { InviteDirectorDialog } from './invite-director-dialog';

export function DirectorCard({ director, facilityName }) {
  const preview = useBoolean();
  const inviteDialog = useBoolean();
  const [resend, { isLoading }] = useResendDirectorInvitationMutation();

  const handleResend = async () => {
    try {
      await resend().unwrap();
      toast.success(`Invitation sent to ${director.email}`);
      preview.onFalse();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Card sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between">
        <div>
          <Typography variant="h6">Facility Director</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
            {director ? `${director.name} · ${director.email}` : 'Invite a director to review overtime for this facility.'}
          </Typography>
        </div>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {director ? (
            <StatusLabel status={director.status} options={INVITATION_STATUS_OPTIONS} />
          ) : (
            <Button variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />} onClick={inviteDialog.onTrue}>
              Add director
            </Button>
          )}
          {director?.status === INVITATION_STATUS.PENDING && (
            <Button variant="outlined" color="inherit" onClick={preview.onTrue}>
              Preview invitation
            </Button>
          )}
        </Stack>
      </Stack>

      {inviteDialog.value && <InviteDirectorDialog onClose={inviteDialog.onFalse} />}
      <InvitationPreviewDialog invitation={preview.value ? { ...director, facilityName } : null} isResending={isLoading} onResend={handleResend} onClose={preview.onFalse} />
    </Card>
  );
}
