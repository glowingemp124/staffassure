import { useState } from 'react';

import Button from '@mui/material/Button';

import { useDataTable } from 'src/hooks/use-data-table';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetStaffListQuery } from 'src/store/api/facility-admin-api';
import { STAFF_ROLE_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, CREDENTIAL_STATUS_OPTIONS } from 'src/constants/workforce';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { useFacilityAccess } from 'src/auth/hooks';

import { StaffTableRow } from './staff-table-row';
import { StaffFormDialog } from './staff-form-dialog';

const COLUMNS = [
  { id: 'name', label: 'Employee' },
  { id: 'role', label: 'Qualification' },
  { id: 'homeUnit', label: 'Home unit' },
  { id: 'employmentType', label: 'Employment' },
  { id: 'weekHours', label: 'This week' },
  { id: 'credentialExpiry', label: 'Credential expires' },
  { id: 'status', label: 'Credential' },
  { id: 'actions', label: '', width: 110 },
];

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...CREDENTIAL_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search name, email or ID' }),
  createFilterField.select({ key: 'role', label: 'Qualification', options: [{ value: 'all', label: 'All qualifications' }, ...STAFF_ROLE_OPTIONS] }),
  createFilterField.select({ key: 'employmentType', label: 'Employment', options: [{ value: 'all', label: 'All types' }, ...EMPLOYMENT_TYPE_OPTIONS] }),
];

const VIEWER_COLUMNS = COLUMNS.filter(({ id }) => !['credentialExpiry', 'status'].includes(id));

const VIEWER_FILTER_FIELDS = [createFilterField.search({ placeholder: 'Search name or ID' }), ...FILTER_FIELDS.slice(2)];

export function StaffListView() {
  const { canManage } = useFacilityAccess();
  const [form, setForm] = useState(null);
  const filterFields = canManage ? FILTER_FIELDS : VIEWER_FILTER_FIELDS;
  const controller = useDataTable({ queryHook: useGetStaffListQuery, defaultFilters: getDefaultFilters(filterFields), filterFields, defaultDense: true });

  const renderRow = (person, options) => <StaffTableRow key={person._id} person={person} onEdit={() => setForm({ person })} {...options} />;

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Staff"
        description={canManage ? 'Qualifications, weekly hours and credentials.' : 'Qualifications and weekly hours.'}
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
        action={
          canManage && (
            <Button variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setForm({})}>
              Add employee
            </Button>
          )
        }
      />

      <DataTable
        controller={controller}
        columns={canManage ? COLUMNS : VIEWER_COLUMNS}
        filterFields={filterFields}
        minWidth={canManage ? 1080 : 800}
        emptyTitle="No employees found"
        renderRow={(person) => renderRow(person)}
        renderListItem={(person) => renderRow(person, { isListItem: true })}
      />

      {form && <StaffFormDialog person={form.person} onClose={() => setForm(null)} />}
    </DashboardContent>
  );
}
