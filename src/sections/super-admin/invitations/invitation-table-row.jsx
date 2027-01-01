import Link from '@mui/material/Link';
import TableCell from '@mui/material/TableCell';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { ROLE_LABELS } from 'src/constants/roles';
import { INVITATION_STATUS, INVITATION_STATUS_OPTIONS } from 'src/constants/facility';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

export function InvitationTableRow({ invitation, isResending, onPreview, onResend, isListItem }) {
  const router = useRouter();
  const detailsPath = paths.superAdmin.facilities.details(invitation.facilityId);
  const isPending = invitation.status === INVITATION_STATUS.PENDING;
  const isAccepted = invitation.status === INVITATION_STATUS.ACCEPTED;
  const openAccepted = isAccepted ? () => router.push(detailsPath) : undefined;
  const openDetails = isPending ? onPreview : openAccepted;

  const actions = [
    {
      key: 'view',
      icon: 'solar:eye-bold',
      tooltip: 'View details',
      onClick: openDetails,
      hidden: !isAccepted,
    },
    { key: 'preview', icon: 'solar:eye-bold', tooltip: 'Preview invitation', onClick: openDetails, hidden: !isPending },
    { key: 'resend', icon: 'solar:plain-bold', tooltip: isResending ? 'Sending…' : 'Resend email', color: 'primary', onClick: onResend, hidden: !isPending },
  ];

  if (isListItem) {
    return (
      <ListItemRow
        onOpen={openDetails}
        title={invitation.name}
        label={<StatusLabel status={invitation.status} options={INVITATION_STATUS_OPTIONS} />}
        description={invitation.email}
        meta={`${ROLE_LABELS[invitation.role]}, ${invitation.facilityName}`}
        actions={<GenericTableRowActions actions={actions} />}
      />
    );
  }

  return (
    <ClickableTableRow onOpen={openDetails}>
      <TableCell>
        <Link component={RouterLink} href={detailsPath} color="inherit" variant="subtitle2">
          {invitation.facilityName}
        </Link>
      </TableCell>
      <TableCell>{invitation.name}</TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{invitation.email}</TableCell>
      <TableCell>{ROLE_LABELS[invitation.role]}</TableCell>
      <TableCell>{fDateTime(invitation.lastSentAt)}</TableCell>
      <TableCell>
        <StatusLabel status={invitation.status} options={INVITATION_STATUS_OPTIONS} />
      </TableCell>
      <TableCell sx={{ py: 0 }}>
        <GenericTableRowActions actions={actions} />
      </TableCell>
    </ClickableTableRow>
  );
}
