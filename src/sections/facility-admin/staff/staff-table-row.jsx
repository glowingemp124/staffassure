import Link from '@mui/material/Link';
import TableCell from '@mui/material/TableCell';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { fDate } from 'src/utils/format-time';
import { getQualification } from 'src/utils/workforce';

import { EMPLOYMENT_TYPE_LABELS, CREDENTIAL_STATUS_OPTIONS } from 'src/constants/workforce';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import { useFacilityAccess } from 'src/auth/hooks';

export function StaffTableRow({ person, onEdit, isListItem }) {
  const router = useRouter();
  const { paths, canManage } = useFacilityAccess();
  const { _id, name, homeUnitName, employmentType, weekHours, credentialExpiry, status } = person;
  const detailsPath = paths.staff.details(_id);
  const openDetails = () => router.push(detailsPath);

  const statusLabel = canManage && <StatusLabel status={status} options={CREDENTIAL_STATUS_OPTIONS} />;
  const actions = (
    <GenericTableRowActions
      actions={[
        { key: 'view', icon: 'solar:eye-bold', tooltip: 'View profile', onClick: openDetails },
        ...(canManage ? [{ key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit employee', onClick: onEdit }] : []),
      ]}
    />
  );

  if (isListItem) {
    return (
      <ListItemRow
        onOpen={openDetails}
        title={name}
        href={detailsPath}
        label={statusLabel}
        description={`${getQualification(person)}, ${homeUnitName}`}
        meta={`${EMPLOYMENT_TYPE_LABELS[employmentType]}, ${weekHours}h this week`}
        actions={actions}
      />
    );
  }

  return (
    <ClickableTableRow onOpen={openDetails}>
      <TableCell>
        <Link component={RouterLink} href={detailsPath} color="inherit" variant="subtitle2">
          {name}
        </Link>
      </TableCell>
      <TableCell>{getQualification(person)}</TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{homeUnitName}</TableCell>
      <TableCell>{EMPLOYMENT_TYPE_LABELS[employmentType]}</TableCell>
      <TableCell>{weekHours}h</TableCell>
      {canManage && <TableCell>{fDate(credentialExpiry)}</TableCell>}
      {canManage && <TableCell>{statusLabel}</TableCell>}
      <TableCell>{actions}</TableCell>
    </ClickableTableRow>
  );
}
