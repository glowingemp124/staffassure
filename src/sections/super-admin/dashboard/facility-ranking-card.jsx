import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fPercent } from 'src/utils/format-number';

import { FACILITY_STATUS_OPTIONS } from 'src/constants/facility';

import { Label } from 'src/components/label';
import { EmptyContent } from 'src/components/empty-content';

import { getFillRate } from 'src/sections/dashboard';
import { AnimatedBar } from 'src/components/animated-bar';
import { InitialsAvatar } from 'src/components/initials-avatar';

const MAX_FACILITIES = 5;

export function FacilityRankingCard({ data, periodLabel, isLoading }) {
  const today = new Map(data?.today.facilities.map((facility) => [facility._id, facility]));

  const facilities = (data?.period.byFacility ?? [])
    .map((facility) => ({ ...facility, rate: getFillRate(facility), openToday: today.get(facility._id)?.coverage.open ?? 0 }))
    .sort((a, b) => (a.rate ?? 101) - (b.rate ?? 101))
    .slice(0, MAX_FACILITIES);

  const renderFacility = ({ _id, name, rate, openToday }, index) => (
    <ListItemButton
      key={_id}
      component={RouterLink}
      href={paths.superAdmin.operations.details(_id)}
      sx={{ py: { xs: 1.25, sm: 1.5 }, px: 1.5, gap: { xs: 1.5, sm: 2 }, borderRadius: 1.5 }}
    >
      <InitialsAvatar name={name} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="subtitle2" noWrap sx={{ flexGrow: 1 }}>
            {name}
          </Typography>
          <Label color={openToday ? 'warning' : 'success'}>
            {openToday ? `${openToday} open` : 'Full'}
            <Box component="span" sx={{ whiteSpace: 'pre', display: { xs: 'none', sm: 'inline' } }}>
              {' today'}
            </Box>
          </Label>
          <Typography variant="subtitle2" sx={{ width: 48, textAlign: 'right' }}>
            {rate === null ? '—' : fPercent(rate)}
          </Typography>
        </Stack>
        <AnimatedBar percent={rate ?? 0} delay={index * 0.08} />
      </Box>
    </ListItemButton>
  );

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title="Facilities"
        subheader={`Lowest coverage first, ${periodLabel}`}
        action={
          <Button component={RouterLink} href={paths.superAdmin.facilities.root} size="small">
            View all
          </Button>
        }
      />
      <Box sx={{ p: { xs: 0.5, sm: 1.5 }, flexGrow: 1 }}>
        {isLoading && <Skeleton variant="rounded" height={200} />}
        {!isLoading && !facilities.length && (
          <EmptyContent title="No active facilities" description="A facility appears here once its admin accepts the invitation." sx={{ py: 5 }} />
        )}
        {facilities.map(renderFacility)}
      </Box>
      {data && (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
          {FACILITY_STATUS_OPTIONS.map(({ value, label, color }) => (
            <Label key={value} color={color}>{`${data.facilities.byStatus[value] ?? 0} ${label.toLowerCase()}`}</Label>
          ))}
        </Stack>
      )}
    </Card>
  );
}
