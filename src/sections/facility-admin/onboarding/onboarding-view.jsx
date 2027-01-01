import { useState } from 'react';

import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import TableCell from '@mui/material/TableCell';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';
import { useDataTable } from 'src/hooks/use-data-table';

import { fDate } from 'src/utils/format-time';
import { handleApiError } from 'src/utils/errorHandler';

import { getQualification } from 'src/utils/workforce';

import { DashboardContent } from 'src/layouts/dashboard';
import { ACCESS_STATUS, ACCESS_STATUS_OPTIONS } from 'src/constants/workforce';
import { useGetOnboardingQuery, useUpdateBackupPoolMutation, useResendStaffInvitationMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { DataTable } from 'src/components/generic-table/data-table';
import { ClickableTableRow } from 'src/components/generic-table/clickable-table-row';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { StaffFormDialog } from '../staff';
import { AcceptInviteDialog } from './accept-invite-dialog';

const COLUMNS = [
  { id: 'name', label: 'Employee' },
  { id: 'email', label: 'Email' },
  { id: 'role', label: 'Qualification' },
  { id: 'lastSentAt', label: 'Invited' },
  { id: 'status', label: 'Access' },
  { id: 'backup', label: 'Backup pool' },
  { id: 'actions', label: '', width: 110 },
];

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...ACCESS_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search name or email' }),
];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function OnboardingView() {
  const router = useRouter();
  const inviteDialog = useBoolean();
  const [personToAccept, setPersonToAccept] = useState(null);
  const [resend] = useResendStaffInvitationMutation();
  const [updateBackup] = useUpdateBackupPoolMutation();
  const controller = useDataTable({ queryHook: useGetOnboardingQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });

  const save = async (mutation, message) => {
    try {
      await mutation.unwrap();
      toast.success(message);
    } catch (error) {
      handleApiError(error);
    }
  };

  const renderParts = (person) => {
    const { _id, name, status, inBackupPool = false } = person;
    const isInvited = status === ACCESS_STATUS.INVITED;
    const openDetails = () => (isInvited ? setPersonToAccept(person) : router.push(paths.facilityAdmin.staff.details(_id)));

    return {
      openDetails,
      label: <StatusLabel status={status} options={ACCESS_STATUS_OPTIONS} />,
      backup: (
        <Switch
          size="small"
          checked={inBackupPool}
          inputProps={{ 'aria-label': `${name} in the backup pool` }}
          onChange={(event) => save(updateBackup({ id: _id, inBackupPool: event.target.checked }), event.target.checked ? 'Added to the backup pool' : 'Removed from the backup pool')}
        />
      ),
      actions: (
        <GenericTableRowActions
          actions={
            isInvited
              ? [
            { key: 'preview', icon: 'solar:letter-opened-bold', tooltip: 'Preview invitation', onClick: openDetails },
            { key: 'resend', icon: 'solar:plain-bold', tooltip: 'Resend invitation', onClick: () => save(resend(_id), `Invitation sent to ${name}`) },
          ]
              : [{ key: 'view', icon: 'solar:eye-bold', tooltip: 'View profile', onClick: openDetails }]
          }
        />
      ),
    };
  };

  const renderRow = (person) => {
    const { label, backup, actions, openDetails } = renderParts(person);
    return (
      <ClickableTableRow key={person._id} onOpen={openDetails}>
        <TableCell sx={{ typography: 'subtitle2' }}>{person.name}</TableCell>
        <TableCell sx={{ color: 'text.secondary' }}>{person.email}</TableCell>
        <TableCell>{getQualification(person)}</TableCell>
        <TableCell>{person.lastSentAt ? fDate(person.lastSentAt) : '—'}</TableCell>
        <TableCell>{label}</TableCell>
        <TableCell>{backup}</TableCell>
        <TableCell>{actions}</TableCell>
      </ClickableTableRow>
    );
  };

  const renderListItem = (person) => {
    const { label, backup, actions, openDetails } = renderParts(person);
    return (
      <ListItemRow
        key={person._id}
        onOpen={openDetails}
        title={person.name}
        label={label}
        description={getQualification(person)}
        meta={
          <>
            {backup} Backup pool
          </>
        }
        actions={actions}
      />
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Onboarding"
        description="Invite employees and choose who is first in line for open shifts."
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
        action={
          <Button variant="contained" color="primary" startIcon={<Iconify icon="solar:user-plus-bold" />} onClick={inviteDialog.onTrue}>
            Invite employee
          </Button>
        }
      />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        minWidth={1040}
        emptyTitle="No employees found"
        renderRow={renderRow}
        renderListItem={renderListItem}
      />

      {inviteDialog.value && <StaffFormDialog isInvite onClose={inviteDialog.onFalse} />}
      {personToAccept && <AcceptInviteDialog person={personToAccept} onClose={() => setPersonToAccept(null)} />}
    </DashboardContent>
  );
}
