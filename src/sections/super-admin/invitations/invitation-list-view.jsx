import { useState } from 'react';

import { useDataTable } from 'src/hooks/use-data-table';

import { DashboardContent } from 'src/layouts/dashboard';
import { INVITATION_STATUS_OPTIONS } from 'src/constants/facility';
import { useGetInvitationsQuery } from 'src/store/api/super-admin-api';

import { PageHeader } from 'src/components/page-header';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { InvitationTableRow } from './invitation-table-row';
import { useResendInvitation } from './use-resend-invitation';
import { InvitationPreviewDialog } from './invitation-preview-dialog';

const COLUMNS = [
  { id: 'facility', label: 'Facility' },
  { id: 'name', label: 'Name' },
  { id: 'email', label: 'Email' },
  { id: 'role', label: 'Role' },
  { id: 'lastSentAt', label: 'Last sent' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 110 },
];

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...INVITATION_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search facility, name or email' }),
];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function InvitationListView() {
  const controller = useDataTable({ queryHook: useGetInvitationsQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });
  const { resend, resendingId } = useResendInvitation();
  const [previewId, setPreviewId] = useState(null);

  const preview = controller.dataList.find((invitation) => invitation._id === previewId);

  const getRowProps = (invitation) => ({
    invitation,
    isResending: resendingId === invitation._id,
    onPreview: () => setPreviewId(invitation._id),
    onResend: () => resend(invitation),
  });

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Invitations"
        description="Track facility account invitations and resend pending ones."
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
      />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        minWidth={1080}
        renderRow={(invitation) => <InvitationTableRow key={invitation._id} {...getRowProps(invitation)} />}
        renderListItem={(invitation) => <InvitationTableRow isListItem key={invitation._id} {...getRowProps(invitation)} />}
      />

      <InvitationPreviewDialog invitation={preview} isResending={resendingId === previewId} onResend={resend} onClose={() => setPreviewId(null)} />
    </DashboardContent>
  );
}
