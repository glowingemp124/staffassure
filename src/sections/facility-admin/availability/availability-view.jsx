import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { fDate, today } from 'src/utils/format-time';
import { handleApiError } from 'src/utils/errorHandler';

import { varAlpha } from 'src/theme/styles';
import { DashboardContent } from 'src/layouts/dashboard';
import { AVAILABILITY, AVAILABILITY_OPTIONS } from 'src/constants/workforce';
import { useGetAvailabilityQuery, useUpdateAvailabilityMutation } from 'src/store/api/facility-admin-api';

import { PageHeader } from 'src/components/page-header';
import { ErrorContent } from 'src/components/error-content';

import { StaffSelect, useStaffSelection } from '../components';

const EDITABLE = [AVAILABILITY.FREE, AVAILABILITY.OFF];

const getOption = (status) => AVAILABILITY_OPTIONS.find(({ value }) => value === status);

export function AvailabilityView() {
  const staff = useStaffSelection();
  const { currentData, error, isFetching, refetch } = useGetAvailabilityQuery(staff.staffId, { skip: !staff.staffId });
  const [updateAvailability] = useUpdateAvailabilityMutation();

  const handleToggle = async (date, { shift, status }) => {
    try {
      await updateAvailability({ id: staff.staffId, date, shift, isAvailable: status === AVAILABILITY.OFF }).unwrap();
    } catch (updateError) {
      handleApiError(updateError);
    }
  };

  const renderShift = (day, item) => {
    const { label, color } = getOption(item.status);
    return (
      <ButtonBase
        key={item.name}
        disabled={day.isPast || !EDITABLE.includes(item.status)}
        aria-label={`${fDate(day.date, 'dddd D MMMM')}, ${item.name}: ${label}`}
        onClick={() => handleToggle(day.date, item)}
        sx={{
          width: 1,
          height: { xs: 24, sm: 28 },
          borderRadius: 0.75,
          typography: 'caption',
          textDecoration: item.status === AVAILABILITY.OFF ? 'line-through' : 'none',
          bgcolor: (theme) => varAlpha(theme.vars.palette[color].mainChannel, 0.16),
          '&:hover': { bgcolor: (theme) => varAlpha(theme.vars.palette[color].mainChannel, 0.32) },
        }}
      >
        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {item.name}
        </Box>
        <Box component="span" sx={{ display: { md: 'none' } }}>
          {item.name[0]}
        </Box>
      </ButtonBase>
    );
  };

  const renderDay = (day) => (
    <Stack
      key={day.date}
      spacing={0.5}
      sx={{ p: { xs: 0.25, sm: 1 }, borderRadius: 1.25, opacity: day.isPast ? 0.4 : 1, border: { sm: '1px solid' }, borderColor: { sm: day.date === today('YYYY-MM-DD') ? 'primary.main' : 'divider' } }}
    >
      <Typography variant="caption" align="center" sx={{ fontWeight: 600 }}>
        {fDate(day.date, 'D')}
        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {fDate(day.date, ' MMM')}
        </Box>
      </Typography>
      {day.shifts.map((item) => renderShift(day, item))}
    </Stack>
  );

  const renderContent = () => {
    if (staff.error || error) return <ErrorContent error={staff.error ?? error} onRetry={staff.error ? staff.refetch : refetch} />;
    if (!currentData) return <Skeleton variant="rounded" height={480} />;

    return (
      <Card sx={{ p: { xs: 1, sm: 3 } }}>
        <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ mb: 2, px: { xs: 1, sm: 0 }, rowGap: 0.5, columnGap: 2.5 }}>
          {AVAILABILITY_OPTIONS.map(({ value, label, color }) => (
            <Stack key={value} direction="row" alignItems="center" spacing={0.75}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: `${color}.main` }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
            </Stack>
          ))}
        </Stack>
        <Box sx={{ gap: { xs: 0.5, sm: 1 }, display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
          {currentData.slice(0, 7).map(({ date }) => (
            <Typography key={date} variant="caption" align="center" sx={{ color: 'text.secondary' }}>
              {fDate(date, 'ddd')}
            </Typography>
          ))}
          {currentData.map(renderDay)}
        </Box>
      </Card>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Availability"
        description="Select a shift to mark it as unavailable. Scheduled shifts and time off are locked."
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={<StaffSelect options={staff.options} value={staff.staffId} onChange={staff.onChange} />}
      />
      {renderContent()}
    </DashboardContent>
  );
}
