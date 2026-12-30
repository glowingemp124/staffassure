import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Skeleton from '@mui/material/Skeleton';

import { selectUser } from 'src/store/slices/userSlice';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetProfileQuery } from 'src/store/api/auth-api';

import { Iconify } from 'src/components/iconify';
import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { ProfileGeneralForm } from './profile-general-form';
import { ProfileChangePasswordForm } from './profile-change-password-form';

const TABS = [
  { value: 'general', label: 'General', icon: 'solar:user-id-bold' },
  { value: 'change-password', label: 'Change password', icon: 'solar:key-minimalistic-bold' },
];

export function ProfileView() {
  const { role } = useSelector(selectUser);
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, error, isFetching, refetch } = useGetProfileQuery();

  const tab = TABS.find(({ value }) => value === searchParams.get('tab'))?.value ?? TABS[0].value;

  const renderGeneral = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={320} />;
    return <ProfileGeneralForm profile={data} role={role} />;
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Profile" description="Manage your account details and password." onRefresh={refetch} isRefreshing={isFetching} />

      <Tabs value={tab} onChange={(event, value) => setSearchParams({ tab: value }, { replace: true })} sx={{ mb: 3 }}>
        {TABS.map(({ value, label, icon }) => (
          <Tab key={value} value={value} label={label} icon={<Iconify icon={icon} />} iconPosition="start" />
        ))}
      </Tabs>

      <Box sx={{ maxWidth: 720 }}>{tab === 'general' ? renderGeneral() : <ProfileChangePasswordForm />}</Box>
    </DashboardContent>
  );
}
