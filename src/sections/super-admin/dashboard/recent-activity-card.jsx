import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fToNow, fDateTime } from 'src/utils/format-time';

import { EmptyContent } from 'src/components/empty-content';

export function RecentActivityCard({ activity = [], isLoading }) {
  const renderEntry = ({ _id, message, facilityName, actor, createdAt }, index) => (
    <Box component="li" key={_id} sx={{ gap: 2, display: 'flex' }}>
      <Box aria-hidden sx={{ pt: 0.75, display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
        <Box sx={{ width: 10, height: 10, flexShrink: 0, borderRadius: '50%', border: '2px solid', borderColor: 'primary.main' }} />
        {index < activity.length - 1 && <Box sx={{ mt: 0.75, width: '2px', flexGrow: 1, borderRadius: 1, bgcolor: 'divider' }} />}
      </Box>
      <Box sx={{ pb: { xs: 2, sm: 2.5 }, minWidth: 0 }}>
        <Typography variant="subtitle2">{facilityName}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {message}
        </Typography>
        <Typography variant="caption" title={fDateTime(createdAt)} sx={{ color: 'text.secondary' }}>
          {actor}, {fToNow(createdAt)} ago
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Card>
      <CardHeader
        title="Recent activity"
        subheader="Latest changes on the platform"
        action={
          <Button component={RouterLink} href={paths.superAdmin.activity} size="small">
            View all
          </Button>
        }
      />
      <CardContent>
        {isLoading && <Skeleton variant="rounded" height={200} />}
        {!isLoading && !activity.length && <EmptyContent title="No activity yet" sx={{ py: 5 }} />}
        <ul>{activity.map(renderEntry)}</ul>
      </CardContent>
    </Card>
  );
}
