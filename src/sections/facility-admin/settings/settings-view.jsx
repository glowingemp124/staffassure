import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

import { pluralize, getShiftWindows } from 'src/utils/facility';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetFacilitySettingsQuery } from 'src/store/api/facility-admin-api';

import { FacilityContactInfo } from 'src/sections/super-admin/facilities/facility-contact-info';

import { Label } from 'src/components/label';
import { InfoRow } from 'src/components/info-row';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { UnitFloors } from './unit-floors';
import { DirectorCard } from './director-card';
import { LateWindowForm } from './late-window-form';
import { TimeOffRulesForm } from './time-off-rules-form';

export function SettingsView() {
  const { data, error, isFetching, refetch } = useGetFacilitySettingsQuery();

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={480} />;

    const { facility, director } = data;
    const { staffing } = facility;

    return (
      <Stack spacing={{ xs: 1.5, sm: 3 }}>
        <UnitFloors facility={facility} />

        <Card>
          <CardHeader
            title="Facility-wide staffing"
            subheader="Charge nurses cover all units."
            action={<Label color="info">{`${pluralize(staffing.chargeNursesPerShift, 'charge nurse')} per shift`}</Label>}
            sx={{ pb: { xs: 2, sm: 3 }, '& .MuiCardHeader-action': { alignSelf: 'center' } }}
          />
        </Card>

        <DirectorCard director={director} facilityName={facility.name} />

        <Box sx={{ gap: { xs: 1.5, sm: 3 }, display: 'grid', alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
          <Card>
            <CardHeader title="Shift times" />
            <CardContent>
              {getShiftWindows(staffing).map(({ name, label, hours }) => (
                <InfoRow key={name} label={name} value={`${label} · ${hours}h`} />
              ))}
              <InfoRow label="Pay period" value={pluralize(staffing.payPeriodDays, 'day')} />
              <InfoRow label="Overtime" value={`Over ${staffing.overtimeThreshold}h a week`} />
              <LateWindowForm staffing={staffing} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader title={facility.name} />
            <CardContent>
              <FacilityContactInfo facility={facility} />
              <TimeOffRulesForm staffing={staffing} />
            </CardContent>
          </Card>
        </Box>
      </Stack>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Facility settings" description="Manage floor coverage and scheduling preferences." onRefresh={refetch} isRefreshing={isFetching} />
      {renderContent()}
    </DashboardContent>
  );
}
