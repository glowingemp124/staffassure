import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { fDate } from 'src/utils/format-time';
import { pluralize } from 'src/utils/facility';

import { getQualification } from 'src/utils/workforce';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCredentialsQuery } from 'src/store/api/facility-admin-api';
import { CREDENTIAL_STATUS_OPTIONS } from 'src/constants/workforce';

import { PageHeader } from 'src/components/page-header';
import { StatusLabel } from 'src/components/status-label';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { CredentialDialog } from './credential-dialog';

const describeDays = (days) => {
  if (days < 0) return `Expired ${pluralize(-days, 'day')} ago`;
  return days === 0 ? 'Expires today' : `Expires in ${pluralize(days, 'day')}`;
};

export function CredentialsView() {
  const [selected, setSelected] = useState(null);
  const { data, error, isFetching, refetch } = useGetCredentialsQuery();

  const renderPerson = (person) => (
    <Card key={person._id} sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ gap: 1.5, display: 'flex', alignItems: 'center' }}>
        <InitialsAvatar name={person.name} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {person.name}
          </Typography>
          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {getQualification(person)}
          </Typography>
        </Box>
        <StatusLabel status={person.status} options={CREDENTIAL_STATUS_OPTIONS} />
      </Box>
      <Box sx={{ mt: 2, gap: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Typography variant="subtitle1">{describeDays(person.daysLeft)}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {fDate(person.credentialExpiry)}
          </Typography>
        </div>
        <Button variant="soft" color="primary" onClick={() => setSelected(person)}>
          Renew
        </Button>
      </Box>
    </Card>
  );

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={240} />;
    if (!data.length) return <EmptyContent filled title="All credentials are valid" sx={{ py: 10 }} />;
    return (
      <Box sx={{ gap: { xs: 1.5, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' } }}>
        {data.map(renderPerson)}
      </Box>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Credentials" description="Renew expiring credentials so staff can stay on the schedule." onRefresh={refetch} isRefreshing={isFetching} />
      {renderContent()}
      {selected && <CredentialDialog person={selected} onClose={() => setSelected(null)} />}
    </DashboardContent>
  );
}
