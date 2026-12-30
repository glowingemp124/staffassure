import dayjs from 'dayjs';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDate, today } from 'src/utils/format-time';

import { varAlpha } from 'src/theme/styles';
import { useGetDailyCoverageQuery } from 'src/store/api/facility-admin-api';

import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';

export function DailyCoverageCard() {
  const [date, setDate] = useState(today('YYYY-MM-DD'));
  const { data, error, isFetching, refetch } = useGetDailyCoverageQuery(date);

  const moveDate = (days) => setDate(dayjs(date).add(days, 'day').format('YYYY-MM-DD'));

  const renderCell = (unit, { filled, total }, shift) => (
    <ButtonBase
      key={shift}
      component={RouterLink}
      href={`${paths.facilityAdmin.schedule}?date=${date}&shift=${shift}&unit=${unit.id}`}
      aria-label={`${unit.name}, ${data.shifts[shift].name}: ${filled} of ${total} filled`}
      sx={{
        height: 40,
        borderRadius: 1,
        typography: 'subtitle2',
        bgcolor: (theme) => varAlpha(theme.vars.palette[filled < total ? 'warning' : 'success'].mainChannel, 0.14),
        '&:hover': { bgcolor: (theme) => varAlpha(theme.vars.palette[filled < total ? 'warning' : 'success'].mainChannel, 0.28) },
      }}
    >
      {filled} / {total}
    </ButtonBase>
  );

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={240} />;
    if (!data.isScheduled) return <EmptyContent title="Not scheduled yet" sx={{ py: 6 }} />;

    return (
      <Box sx={{ gap: 0.75, display: 'grid', alignItems: 'center', gridTemplateColumns: 'minmax(84px, 1.4fr) repeat(3, minmax(0, 1fr))', opacity: isFetching ? 0.6 : 1 }}>
        <span />
        {data.shifts.map(({ name }) => (
          <Typography key={name} variant="caption" align="center" sx={{ color: 'text.secondary' }}>
            {name}
          </Typography>
        ))}
        {data.units.map((unit) => (
          <Box key={unit.id} sx={{ display: 'contents' }}>
            <Typography variant="subtitle2">{unit.name}</Typography>
            {unit.shifts.map((coverage, shift) => renderCell(unit, coverage, shift))}
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <Card>
      <CardHeader
        title="Coverage by unit"
        subheader={`${fDate(date, 'ddd, D MMM')}. Select a cell to open the schedule.`}
        action={
          <Stack direction="row">
            <IconButton aria-label="Previous day" onClick={() => moveDate(-1)}>
              <Iconify icon="eva:arrow-ios-back-fill" />
            </IconButton>
            <IconButton aria-label="Next day" onClick={() => moveDate(1)}>
              <Iconify icon="eva:arrow-ios-forward-fill" />
            </IconButton>
          </Stack>
        }
      />
      <Box sx={{ p: { xs: 2, sm: 3 } }}>{renderContent()}</Box>
    </Card>
  );
}
