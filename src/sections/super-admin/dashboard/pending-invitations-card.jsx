import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fToNow } from 'src/utils/format-time';
import { pluralize } from 'src/utils/facility';

import { ROLE_LABELS } from 'src/constants/roles';
import { INVITATION_STATUS } from 'src/constants/facility';

import { EmptyContent } from 'src/components/empty-content';

import { AnimatedBar } from 'src/components/animated-bar';
import { InitialsAvatar } from 'src/components/initials-avatar';
import { useResendInvitation } from '../invitations';

export function PendingInvitationsCard({ invitations = [], byStatus = {}, isLoading }) {
  const { resend, resendingId } = useResendInvitation();
  const accepted = byStatus[INVITATION_STATUS.ACCEPTED] ?? 0;
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);

  return (
    <Card>
      <CardHeader
        title="Waiting to join"
        subheader={`${accepted} of ${pluralize(total, 'account')} active`}
        action={
          <Button component={RouterLink} href={paths.superAdmin.invitations} size="small">
            View all
          </Button>
        }
      />
      <CardContent>
        <AnimatedBar percent={total ? (accepted / total) * 100 : 0} height={8} sx={{ mb: { xs: 2, sm: 3 } }} />
        {isLoading && <Skeleton variant="rounded" height={200} />}
        {!isLoading && !invitations.length && <EmptyContent title="Everyone has joined" sx={{ py: 5 }} />}
        <Stack spacing={1.5} divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
          {invitations.map((invitation) => (
            <Stack key={invitation._id} direction="row" spacing={{ xs: 1.5, sm: 2 }} alignItems="center">
              <InitialsAvatar name={invitation.name} />
              <Stack sx={{ minWidth: 0, flexGrow: 1 }}>
                <Typography variant="subtitle2" noWrap>
                  {invitation.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {ROLE_LABELS[invitation.role]}, {invitation.facilityName}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Sent {fToNow(invitation.lastSentAt)} ago
                </Typography>
              </Stack>
              <LoadingButton size="small" variant="outlined" loading={resendingId === invitation._id} onClick={() => resend(invitation)} sx={{ flexShrink: 0 }}>
                Resend
              </LoadingButton>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
