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
  createFilterField.search({ placeholder: 'Search name or email' }),
  createFilterField.select({ key: 'role', label: 'Qualification', options: [{ value: 'all', label: 'All qualifications' }, ...STAFF_ROLE_OPTIONS] }),
  createFilterField.select({ key: 'employmentType', label: 'Employment', options: [{ value: 'all', label: 'All types' }, ...EMPLOYMENT_TYPE_OPTIONS] }),
];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function StaffListView() {
  const [form, setForm] = useState(null);
  const controller = useDataTable({ queryHook: useGetStaffListQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });

  const renderRow = (person, options) => <StaffTableRow key={person._id} person={person} onEdit={() => setForm({ person })} {...options} />;

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Staff"
        description="Qualifications, weekly hours and credentials."
        onRefresh={controller.refetch}
        isRefreshing={controller.isFetching}
        action={
          <Button variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setForm({})}>
            Add employee
          </Button>
        }
      />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        minWidth={1080}
        emptyTitle="No employees found"
        renderRow={(person) => renderRow(person)}
        renderListItem={(person) => renderRow(person, { isListItem: true })}
      />

      {form && <StaffFormDialog person={form.person} onClose={() => setForm(null)} />}
    </DashboardContent>
  );
}
