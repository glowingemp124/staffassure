import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';

import { DashboardContent } from 'src/layouts/dashboard';
import { FACILITY_STATUS_OPTIONS } from 'src/constants/facility';
import { useGetFacilityQuery } from 'src/store/api/super-admin-api';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { StatusLabel } from 'src/components/status-label';
import { ErrorContent } from 'src/components/error-content';
import { LoadingScreen } from 'src/components/loading-screen';

import { FacilityContactInfo } from './facility-contact-info';
import { FacilityAccountsCard } from './facility-accounts-card';
import { FacilityStatusDialog } from './facility-status-dialog';
import { FacilityStaffingSummary } from './facility-staffing-summary';

export function FacilityDetailsView() {
  const { id } = useParams();
  const statusDialog = useBoolean();
  const { currentData: facility, error, isFetching, refetch } = useGetFacilityQuery(id);

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!facility) return <LoadingScreen />;

    return (
      <Grid container spacing={{ xs: 1.5, sm: 3 }}>
        <Grid xs={12} md={6}>
          <Stack spacing={{ xs: 1.5, sm: 3 }}>
            <Card>
              <CardHeader title="Contact details" />
              <CardContent>
                <FacilityContactInfo facility={facility} />
              </CardContent>
            </Card>
            <FacilityAccountsCard facility={facility} />
          </Stack>
        </Grid>
        <Grid xs={12} md={6}>
          <Card>
            <CardHeader title="Staffing" />
            <CardContent>
              <FacilityStaffingSummary facility={facility} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title={facility?.name ?? 'Facility'}
        label={facility && <StatusLabel status={facility.status} options={FACILITY_STATUS_OPTIONS} />}
        links={[{ name: 'Facilities', href: paths.superAdmin.facilities.root }, { name: facility?.name ?? 'Facility' }]}
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          facility && (
            <>
              <Button component={RouterLink} href={paths.superAdmin.facilities.edit(id)} variant="outlined" startIcon={<Iconify icon="solar:pen-bold" />}>
                Edit facility
              </Button>
              <Button variant="soft" color={facility.isActive ? 'error' : 'primary'} onClick={statusDialog.onTrue}>
                {facility.isActive ? 'Deactivate' : 'Reactivate'}
              </Button>
            </>
          )
        }
      />
      {renderContent()}
      {facility && <FacilityStatusDialog facility={facility} open={statusDialog.value} onClose={statusDialog.onFalse} />}
    </DashboardContent>
  );
}
