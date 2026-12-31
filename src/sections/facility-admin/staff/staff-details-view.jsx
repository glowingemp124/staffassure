import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { useParams } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';

import { formatPhone } from 'src/utils/phone';
import { fDate } from 'src/utils/format-time';
import { formatShiftDate, formatShiftPlace, getQualification, formatWorkingDays, formatPreferredShifts } from 'src/utils/workforce';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetStaffMemberQuery } from 'src/store/api/facility-admin-api';
import { SLOT_STATUS_OPTIONS, EMPLOYMENT_TYPE_LABELS, CREDENTIAL_STATUS_OPTIONS } from 'src/constants/workforce';

import { Iconify } from 'src/components/iconify';
import { InfoRow } from 'src/components/info-row';
import { PageHeader } from 'src/components/page-header';
import { AnimatedBar } from 'src/components/animated-bar';
import { ListItemRow } from 'src/components/list-item-row';
import { StatusLabel } from 'src/components/status-label';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { LoadingScreen } from 'src/components/loading-screen';

import { useFacilityAccess } from 'src/auth/hooks';

import { StaffFormDialog } from './staff-form-dialog';

export function StaffDetailsView() {
  const { id } = useParams();
  const form = useBoolean();
  const { paths, canManage } = useFacilityAccess();
  const { data: person, error, isLoading, isFetching, refetch } = useGetStaffMemberQuery(id);

  const renderContent = () => {
    if (isLoading) return <LoadingScreen />;
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    const { weekHours, overtimeThreshold, upcomingShifts } = person;

    return (
      <Grid container spacing={{ xs: 1.5, sm: 3 }}>
        <Grid xs={12} md={5}>
          <Stack spacing={{ xs: 1.5, sm: 3 }}>
            <Card>
              <CardHeader title="Hours this week" />
              <CardContent>
                <Typography variant="h3" component="p">
                  {weekHours}h
                  <Box component="span" sx={{ typography: 'body2', color: 'text.secondary' }}>
                    {` of ${overtimeThreshold}h before overtime`}
                  </Box>
                </Typography>
                <Box sx={{ mt: 1.5 }}>
                  <AnimatedBar percent={Math.min((weekHours / overtimeThreshold) * 100, 100)} />
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardHeader title="Employee details" />
              <CardContent>
                <InfoRow label="Employee ID" value={person.employeeId} />
                <InfoRow label="Qualification" value={getQualification(person)} />
                <InfoRow label="Employment" value={EMPLOYMENT_TYPE_LABELS[person.employmentType]} />
                <InfoRow label="Weekly contracted hours" value={person.contractedHours ? `${person.contractedHours}h` : 'Not set'} />
                <InfoRow label="Available days" value={formatWorkingDays(person.workingDays)} />
                <InfoRow label="Preferred shifts" value={formatPreferredShifts(person.preferredShifts)} />
                <InfoRow label="Home unit" value={person.homeUnitName} />
                <InfoRow label="Works in other units" value={person.canFloat ? 'Yes' : 'No'} />
                {canManage && (
                  <>
                    <InfoRow label="Backup pool" value={person.inBackupPool ? 'Yes' : 'No'} />
                    <InfoRow label="Credential number" value={person.credentialNumber} />
                    <InfoRow label="Credential expires" value={fDate(person.credentialExpiry)} />
                    <InfoRow label="Email" value={person.email} />
                    <InfoRow label="Phone" value={formatPhone(person.phone)} />
                  </>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
        <Grid xs={12} md={7}>
          <Card>
            <CardHeader title="Upcoming shifts" subheader="Next 14 days" sx={{ mb: 2 }} />
            {upcomingShifts.length ? (
              <Box component="ul" sx={{ m: 0, p: 0, pb: 1, listStyle: 'none', borderTop: '1px dashed', borderColor: 'divider', '& > li': { px: { sm: 3 } } }}>
                {upcomingShifts.map(({ id: slotId, shift, status }) => (
                  <ListItemRow
                    key={slotId}
                    title={formatShiftDate(shift)}
                    label={<StatusLabel status={status} options={SLOT_STATUS_OPTIONS} />}
                    description={formatShiftPlace(shift)}
                    meta={shift.time}
                  />
                ))}
              </Box>
            ) : (
              <EmptyContent title="No upcoming shifts" sx={{ py: 8 }} />
            )}
          </Card>
        </Grid>
      </Grid>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title={person?.name ?? 'Employee'}
        label={
          canManage && person && <StatusLabel status={person.status} options={CREDENTIAL_STATUS_OPTIONS.map((option) => ({ ...option, label: `Credential ${option.label.toLowerCase()}` }))} />
        }
        links={[{ name: 'Staff', href: paths.staff.root }, { name: person?.name ?? 'Employee' }]}
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          canManage && (
            <Button variant="contained" color="primary" disabled={!person} startIcon={<Iconify icon="solar:pen-bold" />} onClick={form.onTrue}>
              Edit
            </Button>
          )
        }
      />
      {renderContent()}
      {form.value && <StaffFormDialog person={person} onClose={form.onFalse} />}
    </DashboardContent>
  );
}
