import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetFacilitySettingsQuery } from 'src/store/api/facility-admin-api';

import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { ShiftLengthsForm } from './shift-lengths-form';

export function ShiftLengthsView() {
  const { data, error, isFetching, refetch } = useGetFacilitySettingsQuery();

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    return data ? <ShiftLengthsForm staffing={data.facility.staffing} /> : <Skeleton variant="rounded" height={240} />;
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Shift lengths" description="Three shifts in a row must cover 24 hours." onRefresh={refetch} isRefreshing={isFetching} />
      {renderContent()}
    </DashboardContent>
  );
}
