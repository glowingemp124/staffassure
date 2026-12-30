import { paths } from 'src/routes/paths';
import { useParams, useSearchParams } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetFacilityQuery } from 'src/store/api/super-admin-api';

import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';
import { LoadingScreen } from 'src/components/loading-screen';

import { FacilityForm } from './form';

export function FacilityEditView() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const { currentData: facility, error, isFetching, fulfilledTimeStamp, refetch } = useGetFacilityQuery(id);

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!facility) return <LoadingScreen />;
    return <FacilityForm key={fulfilledTimeStamp} facility={facility} initialStep={searchParams.get('step')} />;
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Edit facility"
        links={[
          { name: 'Facilities', href: paths.superAdmin.facilities.root },
          { name: facility?.name ?? 'Facility', href: paths.superAdmin.facilities.details(id) },
          { name: 'Edit' },
        ]}
        onRefresh={refetch}
        isRefreshing={isFetching}
      />
      {renderContent()}
    </DashboardContent>
  );
}
