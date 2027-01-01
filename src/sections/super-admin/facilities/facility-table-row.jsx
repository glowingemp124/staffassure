import { useDispatch } from 'react-redux';

import Link from '@mui/material/Link';
import TableCell from '@mui/material/TableCell';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { handleApiError } from 'src/utils/errorHandler';

import { ROLES } from 'src/constants/roles';
import { startPeek } from 'src/store/slices/userSlice';
import { usePeekFacilityMutation } from 'src/store/api/super-admin-api';
import { FACILITY_STATUS, CARE_TYPE_LABELS, FACILITY_STATUS_OPTIONS } from 'src/constants/facility';

import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

export function FacilityTableRow({ facility, isListItem }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [peekFacility, { isLoading: isOpening }] = usePeekFacilityMutation();
  const { _id, name, address, careType, accounts, staffCount, status } = facility;
  const detailsPath = paths.superAdmin.facilities.details(_id);
  const openDetails = () => router.push(detailsPath);

  const handlePeek = async () => {
    if (isOpening) return;
    try {
      dispatch(startPeek(await peekFacility(_id).unwrap()));
    } catch (error) {
      handleApiError(error);
    }
  };

  const actions = [
    { key: 'peek', icon: 'solar:login-3-bold', tooltip: isOpening ? 'Opening…' : 'Peek into facility', color: 'primary', onClick: handlePeek, hidden: status !== FACILITY_STATUS.ACTIVE },
    { key: 'view', icon: 'solar:eye-bold', tooltip: 'View facility', onClick: openDetails },
    { key: 'edit', icon: 'solar:pen-bold', tooltip: 'Edit facility', onClick: () => router.push(paths.superAdmin.facilities.edit(_id)) },
  ];

  if (isListItem) {
    return (
      <ListItemRow
        onOpen={openDetails}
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
    <ClickableTableRow onOpen={openDetails}>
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
    </ClickableTableRow>
  );
}
