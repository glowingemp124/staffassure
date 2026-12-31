import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { pluralize } from 'src/utils/facility';

import { useGetShiftCoverQuery } from 'src/store/api/facility-admin-api';

import { InfoRow } from 'src/components/info-row';
import { ErrorContent } from 'src/components/error-content';

/** Who could take an open position, for roles that can't assign it themselves. */
export function AvailableStaff({ slotId }) {
  const { data, error, refetch } = useGetShiftCoverQuery(slotId, { refetchOnMountOrArgChange: true });

  if (error) return <ErrorContent error={error} onRetry={refetch} />;
  if (!data) return <Skeleton variant="rounded" height={160} sx={{ mt: 2 }} />;

  return (
    <>
      <Typography variant="subtitle2" sx={{ mt: 2 }}>
        {pluralize(data.eligible.length, 'person', 'people')} available
      </Typography>
      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
        Only the Facility Admin can assign staff.
      </Typography>
      {data.eligible.map(({ _id, name, weekHours, isOvertime }) => (
        <InfoRow key={_id} label={name} value={`${weekHours}h this week${isOvertime ? ', needs overtime' : ''}`} />
      ))}
    </>
  );
}
