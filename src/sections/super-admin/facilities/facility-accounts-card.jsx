import { useState } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { ROLE_LABELS, FACILITY_ROLES } from 'src/constants/roles';
import { INVITATION_STATUS, INVITATION_STATUS_OPTIONS } from 'src/constants/facility';

import { StatusLabel } from 'src/components/status-label';

import { useResendInvitation, InvitationPreviewDialog } from '../invitations';

export function FacilityAccountsCard({ facility }) {
  const { resend, resendingId } = useResendInvitation();
  const [previewId, setPreviewId] = useState(null);

  const preview = facility.accounts.find((account) => account._id === previewId);

  const renderAccount = (role) => {
    const account = facility.accounts.find((item) => item.role === role);

    if (!account) {
      return (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Unassigned
        </Typography>
      );
    }

    const isPaused = account.status === INVITATION_STATUS.PENDING && !facility.isActive;
    const status = isPaused ? INVITATION_STATUS.PAUSED : account.status;

    return (
      <>
        <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
          <div>
            <Typography variant="subtitle2">{account.name}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
              {account.email}
            </Typography>
          </div>
          <StatusLabel status={status} options={INVITATION_STATUS_OPTIONS} />
        </Stack>

        {status === INVITATION_STATUS.PENDING && (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
            <Button size="small" variant="outlined" onClick={() => setPreviewId(account._id)}>
              Preview invite
            </Button>
            <LoadingButton size="small" loading={resendingId === account._id} onClick={() => resend(account)}>
              Resend email
            </LoadingButton>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Last sent {fDateTime(account.lastSentAt)}
            </Typography>
          </Stack>
        )}
      </>
    );
  };

  return (
    <Card>
      <CardHeader
        title="Facility accounts"
        action={
          <Button component={RouterLink} href={`${paths.superAdmin.facilities.edit(facility._id)}?step=accounts`} size="small">
            Assign roles
          </Button>
        }
      />
      <CardContent>
        <Stack spacing={2} divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
          {FACILITY_ROLES.map((role) => (
            <div key={role}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {ROLE_LABELS[role]}
              </Typography>
              {renderAccount(role)}
            </div>
          ))}
        </Stack>
      </CardContent>

      <InvitationPreviewDialog
        invitation={preview && { ...preview, facilityName: facility.name }}
        isResending={!!previewId && resendingId === previewId}
        onResend={resend}
        onClose={() => setPreviewId(null)}
      />
    </Card>
  );
}
