import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftDate, formatShiftPlace } from 'src/utils/workforce';

import { DashboardContent } from 'src/layouts/dashboard';
import { ALERT_STATUS, ALERT_POOL_LABELS, ALERT_STATUS_OPTIONS } from 'src/constants/workforce';
import { useGetAlertsQuery, useAssignShiftMutation, useNotifyMoreStaffMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { PageHeader } from 'src/components/page-header';
import { StatusLabel } from 'src/components/status-label';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { PositionDialog } from '../schedule';

export function AlertsView() {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const { data, error, isFetching, refetch } = useGetAlertsQuery();
  const [assign, { isLoading: isAssigning }] = useAssignShiftMutation();
  const [notifyMore, { isLoading: isNotifying }] = useNotifyMoreStaffMutation();

  const handleAssign = async (slot, { staffId, staffName }) => {
    try {
      const { isOvertime } = await assign({ id: slot.id, staffId, reason: 'Volunteered from a backup alert' }).unwrap();
      toast.success(isOvertime ? 'Overtime sent to the director' : `${staffName} added as a draft`);
    } catch (assignError) {
      handleApiError(assignError);
    }
  };

  const handleNotify = async (slot) => {
    try {
      const { count } = await notifyMore(slot.id).unwrap();
      if (count) toast.success(`${pluralize(count, 'more person', 'more people')} notified`);
      else toast.info('Everyone who qualifies has already been notified');
    } catch (notifyError) {
      handleApiError(notifyError);
    }
  };

  const renderAlert = (slot, alert) => (
    <Stack key={alert._id} component="li" direction="row" alignItems="center" spacing={1.5} sx={{ py: 1 }}>
      <InitialsAvatar name={alert.staffName ?? '?'} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          {alert.staffName ?? 'No match'}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {ALERT_POOL_LABELS[alert.pool]}
        </Typography>
      </Box>
      <StatusLabel status={alert.status} options={ALERT_STATUS_OPTIONS} />
      {alert.status === ALERT_STATUS.VOLUNTEERED && (
        <Button size="small" variant="contained" color="primary" disabled={isAssigning || !alert.isAvailable} onClick={() => handleAssign(slot, alert)}>
          Assign
        </Button>
      )}
    </Stack>
  );

  const renderShift = ({ slot, alerts }) => (
    <Card key={slot.id}>
      <CardHeader title={formatShiftPlace(slot.shift)} subheader={`${formatShiftDate(slot.shift)}, ${slot.shift.time}`} />
      <Box component="ul" sx={{ m: 0, px: { xs: 2, sm: 3 }, py: 1, listStyle: 'none', maxHeight: 340, overflowY: 'auto' }}>
        {alerts.map((alert) => renderAlert(slot, alert))}
      </Box>
      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
        <Button color="inherit" disabled={isNotifying} onClick={() => handleNotify(slot)}>
          Notify more staff
        </Button>
        <Button variant="outlined" color="inherit" onClick={() => setSelectedSlot(slot)}>
          Fill shift
        </Button>
      </Stack>
    </Card>
  );

  const renderContent = () => {
    if (error) return <ErrorContent error={error} onRetry={refetch} />;
    if (!data) return <Skeleton variant="rounded" height={320} />;
    if (!data.length) return <EmptyContent filled title="No active alerts" description="Backup staff are notified when someone calls out." sx={{ py: 10 }} />;
    return (
      <Box sx={{ gap: { xs: 1.5, sm: 3 }, display: 'grid', alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>{data.map(renderShift)}</Box>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader title="Backup alerts" description="See who was asked to cover open shifts and how they replied." onRefresh={refetch} isRefreshing={isFetching} />
      {renderContent()}
      {selectedSlot && <PositionDialog slot={selectedSlot} onClose={() => setSelectedSlot(null)} />}
    </DashboardContent>
  );
}
