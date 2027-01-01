import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useDataTable } from 'src/hooks/use-data-table';

import { DashboardContent } from 'src/layouts/dashboard';
import { FACILITY_STATUS, FACILITY_STATUS_OPTIONS } from 'src/constants/facility';
import { useGetFacilitiesQuery, useGetFacilityStatsQuery } from 'src/store/api/super-admin-api';

import { Iconify } from 'src/components/iconify';
import { StatCardGrid } from 'src/components/stat-card';
import { PageHeader } from 'src/components/page-header';
import { DataTable } from 'src/components/generic-table/data-table';
import { createFilterField, getDefaultFilters } from 'src/components/generic-table/table-filter-fields';

import { FacilityTableRow } from './facility-table-row';

const COLUMNS = [
  { id: 'name', label: 'Facility' },
  { id: 'address', label: 'Address' },
  { id: 'careType', label: 'Care type' },
  { id: 'admin', label: 'Facility admin' },
  { id: 'staffCount', label: 'Staff' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: '', width: 150 },
];

const FILTER_FIELDS = [
  createFilterField.status({ options: [{ value: 'all', label: 'All' }, ...FACILITY_STATUS_OPTIONS] }),
  createFilterField.search({ placeholder: 'Search name or address' }),
];

const DEFAULT_FILTERS = getDefaultFilters(FILTER_FIELDS);

export function FacilityListView() {
  const router = useRouter();
  const controller = useDataTable({ queryHook: useGetFacilitiesQuery, defaultFilters: DEFAULT_FILTERS, filterFields: FILTER_FIELDS, defaultDense: true });
  const stats = useGetFacilityStatsQuery();

  const filterByStatus = (status) => () => controller.handleFilterChange('status', status);

  const handleRefresh = () => {
    controller.refetch();
    stats.refetch();
  };

  const cards = [
    { title: 'Total facilities', value: stats.data?.total ?? '—', icon: 'solar:buildings-2-bold', onClick: filterByStatus('all') },
    { title: 'Active', value: stats.data?.active ?? '—', icon: 'solar:check-circle-bold', color: 'success', onClick: filterByStatus(FACILITY_STATUS.ACTIVE) },
    {
      title: 'Pending invitations',
      value: stats.data?.pendingInvitations ?? '—',
      icon: 'solar:letter-bold',
      color: 'warning',
      onClick: () => router.push(paths.superAdmin.invitations),
    },
    { title: 'Inactive', value: stats.data?.inactive ?? '—', icon: 'solar:forbidden-circle-bold', color: 'error', onClick: filterByStatus(FACILITY_STATUS.INACTIVE) },
  ];

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Facilities"
        description="Set up care locations and manage access for each team."
        onRefresh={handleRefresh}
        isRefreshing={controller.isFetching || stats.isFetching}
        action={
          <Button component={RouterLink} href={paths.superAdmin.facilities.new} variant="contained" color="primary" startIcon={<Iconify icon="mingcute:add-line" />}>
            Add facility
          </Button>
        }
      />

      <StatCardGrid stats={cards} isLoading={stats.isLoading} />

      <DataTable
        controller={controller}
        columns={COLUMNS}
        filterFields={FILTER_FIELDS}
        minWidth={1080}
        emptyTitle="No facilities found"
        renderRow={(facility) => <FacilityTableRow key={facility._id} facility={facility} />}
        renderListItem={(facility) => <FacilityTableRow key={facility._id} facility={facility} isListItem />}
      />
    </DashboardContent>
  );
}
