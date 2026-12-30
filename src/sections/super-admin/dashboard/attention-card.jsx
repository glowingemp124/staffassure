import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { FACILITY_STATUS } from 'src/constants/facility';

import { Iconify } from 'src/components/iconify';
import { AnimateNumber } from 'src/components/animate';
import { EmptyContent } from 'src/components/empty-content';

import { IconTile } from 'src/components/icon-tile';

const { operations, facilities } = paths.superAdmin;

const getItems = ({ today, workload, facilities: { byStatus } }) =>
  [
    { label: 'Unfilled positions today', value: today.open, icon: 'solar:user-cross-bold-duotone', href: operations.root },
    { label: 'Call-outs today', value: today.callOuts, icon: 'solar:phone-calling-bold-duotone', href: operations.root },
    { label: 'Pending staff requests', value: workload.pendingRequests, icon: 'solar:inbox-bold-duotone', href: operations.root },
    { label: 'Overtime to approve', value: workload.pendingOvertime, icon: 'solar:clock-circle-bold-duotone', href: operations.root },
    { label: 'Timesheets to review', value: workload.timesheetsAwaitingReview, icon: 'solar:document-text-bold-duotone', href: operations.root },
    { label: 'Facilities awaiting admin', value: byStatus[FACILITY_STATUS.AWAITING_ADMIN] ?? 0, icon: 'solar:buildings-2-bold-duotone', href: facilities.root },
  ].filter(({ value }) => value);

export function AttentionCard({ data, isLoading }) {
  const items = data ? getItems(data) : [];

  return (
    <Card>
      <CardHeader title="Needs attention" subheader="Open items across active facilities" />
      <Box sx={{ p: { xs: 0.75, sm: 1.5 } }}>
        {isLoading && <Skeleton variant="rounded" height={320} />}
        {!isLoading && !items.length && <EmptyContent title="All clear" description="Nothing needs your attention right now." sx={{ py: 8 }} />}
        {items.map(({ label, value, icon, href }) => (
          <ListItemButton
            key={label}
            component={RouterLink}
            href={href}
            sx={{
              p: { xs: 1, sm: 1.25 },
              gap: { xs: 1.5, sm: 2 },
              borderRadius: 1.5,
              '& [data-arrow]': {
                display: { xs: 'none', sm: 'inline-flex' },
                opacity: 0,
                translate: '-6px 0',
                transition: 'opacity 0.2s, translate 0.2s',
              },
              '&:hover [data-arrow], &:focus-visible [data-arrow]': { opacity: 1, translate: '0 0' },
            }}
          >
            <IconTile icon={icon} />
            <Typography variant="body2" sx={{ flexGrow: 1 }}>
              {label}
            </Typography>
            <Iconify data-arrow icon="eva:arrow-forward-fill" width={18} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" component="span">
              <AnimateNumber value={value} />
            </Typography>
          </ListItemButton>
        ))}
      </Box>
    </Card>
  );
}
