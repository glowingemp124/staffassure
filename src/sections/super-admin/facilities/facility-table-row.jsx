import Link from '@mui/material/Link';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { ROLES } from 'src/constants/roles';
import { CARE_TYPE_LABELS, FACILITY_STATUS_OPTIONS } from 'src/constants/facility';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

export function FacilityTableRow({ facility, isListItem }) {
  const router = useRouter();
  const { _id, name, address, careType, accounts, staffCount, status } = facility;
  const detailsPath = paths.superAdmin.facilities.details(_id);

  const actions = [
    { key: 'view', icon: 'solar:eye-bold', tooltip: 'View facility', onClick: () => router.push(detailsPath) },
    { key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit facility', onClick: () => router.push(paths.superAdmin.facilities.edit(_id)) },
  ];

  if (isListItem) {
    return (
      <ListItemRow
        title={name}
        href={detailsPath}
        label={<StatusLabel status={status} options={FACILITY_STATUS_OPTIONS} />}
        description={address}
        meta={`${CARE_TYPE_LABELS[careType]}, ${staffCount} staff`}
        actions={<GenericTableRowActions actions={actions} />}
      />
    );
  }

  return (
    <TableRow hover>
      <TableCell>
        <Link component={RouterLink} href={detailsPath} color="inherit" variant="subtitle2">
          {name}
        </Link>
      </TableCell>
      <TableCell sx={{ color: 'text.secondary' }}>{address}</TableCell>
      <TableCell>{CARE_TYPE_LABELS[careType]}</TableCell>
      <TableCell>{accounts.find((account) => account.role === ROLES.FACILITY_ADMIN)?.name}</TableCell>
      <TableCell>{staffCount}</TableCell>
      <TableCell>
        <StatusLabel status={status} options={FACILITY_STATUS_OPTIONS} />
      </TableCell>
      <TableCell>
        <GenericTableRowActions actions={actions} />
      </TableCell>
    </TableRow>
  );
}
