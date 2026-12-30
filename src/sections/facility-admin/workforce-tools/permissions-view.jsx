import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';

import { handleApiError } from 'src/utils/errorHandler';

import { DashboardContent } from 'src/layouts/dashboard';
import { INVITATION_STATUS } from 'src/constants/facility';
import { useGetFacilitySettingsQuery, useUpdatePermissionsMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

const PERMISSIONS = [
  { name: 'callOuts', label: 'Record call-outs' },
  { name: 'decisions', label: 'Review and decide requests' },
];

export function PermissionsView() {
  const { data, error, isFetching, refetch } = useGetFacilitySettingsQuery();
  const [updatePermissions, { isLoading }] = useUpdatePermissionsMutation();

  const handleChange = async (name, isAllowed) => {
    try {
      await updatePermissions({ ...data.permissions, [name]: isAllowed }).unwrap();
      toast.success('Permissions updated');
    } catch (updateError) {
      handleApiError(updateError);
    }
  };

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={200} />;
    const { supervisor, permissions } = data;

    return (
      <Card sx={{ maxWidth: 640 }}>
        <CardHeader title={supervisor?.name ?? 'No supervisor yet'} subheader={supervisor?.email} />
        <CardContent>
          {supervisor?.status !== INVITATION_STATUS.ACCEPTED && (
            <Alert severity="info" sx={{ mb: 2 }}>
              These apply once your facility has a supervisor who has accepted the invitation.
            </Alert>
          )}
          {PERMISSIONS.map(({ name, label }) => (
            <FormControlLabel
              key={name}
              label={label}
              sx={{ display: 'flex' }}
              control={<Switch checked={permissions[name]} disabled={isLoading} onChange={(event) => handleChange(name, event.target.checked)} />}
            />
          ))}
        </CardContent>
      </Card>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Supervisor permissions" description="Overtime decisions always stay with the director." onRefresh={refetch} isRefreshing={isFetching} />
      {renderContent()}
    </DashboardContent>
  );
}
