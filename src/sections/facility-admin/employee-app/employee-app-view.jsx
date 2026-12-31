import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { handleApiError } from 'src/utils/errorHandler';
import { formatShiftDate, formatShiftPlace, getQualification } from 'src/utils/workforce';

import { APP } from 'src/constants/app';
import { DashboardContent } from 'src/layouts/dashboard';
import { useReplyToAlertMutation, useReplyToShiftMutation, useGetEmployeeAppQuery } from 'src/store/api/facility-admin-api';
import { SLOT_STATUS, ALERT_STATUS, SLOT_STATUS_OPTIONS, REQUEST_TYPE_LABELS, ALERT_STATUS_OPTIONS, REQUEST_STATUS_OPTIONS } from 'src/constants/workforce';

import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';
import { PageHeader } from 'src/components/page-header';
import { StatusLabel } from 'src/components/status-label';
import { ErrorContent } from 'src/components/error-content';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { StaffSelect, useStaffSelection } from '../components';
import { LogTimeDialog } from './log-time-dialog';
import { TimeOffDialog } from './time-off-dialog';

export function EmployeeAppView() {
  const staff = useStaffSelection();
  const [timeOffShift, setTimeOffShift] = useState(null);
  const [timeLogShift, setTimeLogShift] = useState(null);
  const { currentData: data, error, isFetching, refetch } = useGetEmployeeAppQuery(staff.staffId, { skip: !staff.staffId });
  const [reply, { isLoading: isReplying }] = useReplyToAlertMutation();
  const [replyToShift, { isLoading: isAnswering }] = useReplyToShiftMutation();

  const handleReply = async (alert, isVolunteering) => {
    try {
      await reply({ id: alert._id, isVolunteering }).unwrap();
      toast.success(isVolunteering ? 'Volunteered for the shift' : 'Passed on the shift');
    } catch (replyError) {
      handleApiError(replyError);
    }
  };

  const handleShiftReply = async (item, isAccepted) => {
    try {
      await replyToShift({ id: staff.staffId, slotId: item.id, isAccepted }).unwrap();
      toast.success(isAccepted ? 'Shift accepted' : 'Shift declined. The position is open again.');
    } catch (replyError) {
      handleApiError(replyError);
    }
  };

  const renderItem = ({ key, shift, label, actions }) => (
    <Box key={key} sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography variant="subtitle2">{formatShiftDate(shift)}</Typography>
        {label}
      </Stack>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {formatShiftPlace(shift)}, {shift.time}
      </Typography>
      {actions && (
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          {actions}
        </Stack>
      )}
    </Box>
  );

  const renderSection = (title, items, emptyText) => (
    <div>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>
        {title}
      </Typography>
      <Stack spacing={1} sx={{ mt: 0.5 }}>
        {items.length ? items : <Typography variant="body2">{emptyText}</Typography>}
      </Stack>
    </div>
  );

  const renderAlert = (alert) =>
    renderItem({
      key: alert._id,
      shift: alert.shift,
      label: <StatusLabel status={alert.status} options={ALERT_STATUS_OPTIONS} />,
      actions: alert.status === ALERT_STATUS.NOTIFIED && (
        <>
          <Button size="small" variant="contained" color="primary" disabled={isReplying} onClick={() => handleReply(alert, true)}>
            Volunteer
          </Button>
          <Button size="small" color="inherit" disabled={isReplying} onClick={() => handleReply(alert, false)}>
            Pass
          </Button>
        </>
      ),
    });

  const renderWaitingShift = (item) =>
    renderItem({
      key: item.id,
      shift: item.shift,
      label: <StatusLabel status={SLOT_STATUS.WAITING} options={SLOT_STATUS_OPTIONS} />,
      actions: (
        <>
          <Button size="small" variant="contained" color="primary" disabled={isAnswering} onClick={() => handleShiftReply(item, true)}>
            Accept
          </Button>
          <Button size="small" color="inherit" disabled={isAnswering} onClick={() => handleShiftReply(item, false)}>
            Decline
          </Button>
        </>
      ),
    });

  const renderShift = (item) => {
    const getAction = () => {
      if (item.canLogTime) return { text: 'Log hours', onClick: () => setTimeLogShift(item) };
      if (item.canRequestTimeOff && !item.hasRequest) return { text: 'Request time off', onClick: () => setTimeOffShift(item) };
      return null;
    };
    const action = getAction();
    const note = (item.isTimeLogged && 'Hours sent') || (item.hasRequest && 'Request pending');

    return renderItem({
      key: item.id,
      shift: item.shift,
      label: note && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {note}
        </Typography>
      ),
      actions: action && (
        <Button size="small" variant="soft" color="primary" onClick={action.onClick}>
          {action.text}
        </Button>
      ),
    });
  };

  const renderRequest = ({ _id, type, status }) => (
    <Stack key={_id} direction="row" justifyContent="space-between" sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.paper' }}>
      <Typography variant="subtitle2">{REQUEST_TYPE_LABELS[type]}</Typography>
      <StatusLabel status={status} options={REQUEST_STATUS_OPTIONS} />
    </Stack>
  );

  const waitingShifts = data?.shifts.filter(({ isWaiting }) => isWaiting) ?? [];
  const acceptedShifts = data?.shifts.filter(({ isWaiting }) => !isWaiting) ?? [];

  const renderPhone = () => (
    <Box sx={{ p: { xs: 0, sm: 1.25 }, width: 1, maxWidth: { sm: 380 }, mx: 'auto', borderRadius: { xs: 2, sm: 5 }, bgcolor: { sm: 'grey.900' } }}>
      <Box sx={{ height: { sm: 660 }, overflowY: 'auto', borderRadius: { xs: 2, sm: 4 }, bgcolor: 'background.neutral' }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 2, color: 'primary.contrastText', bgcolor: 'primary.main' }}>
          <InitialsAvatar name={data.person.name} sx={{ color: 'primary.main', bgcolor: 'common.white' }} />
          <div>
            <Typography variant="caption">{APP.NAME}</Typography>
            <Typography variant="subtitle1">Hi, {data.person.name.split(' ')[0]}</Typography>
          </div>
        </Stack>
        <Stack spacing={2.5} sx={{ p: 2 }}>
          {waitingShifts.length > 0 && renderSection('Shifts to accept', waitingShifts.map(renderWaitingShift))}
          {renderSection('Open shifts for you', data.alerts.map(renderAlert), 'No open shifts right now.')}
          {renderSection('My shifts', acceptedShifts.map(renderShift), 'No published shifts.')}
          {renderSection('My requests', data.requests.map(renderRequest), 'No requests yet.')}
        </Stack>
      </Box>
    </Box>
  );

  const renderContent = () => {
    if (staff.error || error) return <ErrorContent error={staff.error ?? error} onRetry={staff.error ? staff.refetch : refetch} />;
    if (!data) return <Skeleton variant="rounded" height={600} />;
    const { person } = data;

    return (
      <Box sx={{ gap: 3, display: 'grid', alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 400px' } }}>
        <Card sx={{ order: { xs: 1, md: 0 } }}>
          <CardHeader title={person.name} subheader="What this employee has in progress" />
          <CardContent>
            <InfoRow label="Qualification" value={getQualification(person)} />
            <InfoRow label="Home unit" value={person.homeUnitName} />
            <InfoRow label="Hours this week" value={`${person.weekHours}h`} />
            <InfoRow label="Backup pool" value={person.inBackupPool ? 'Yes' : 'No'} />
            <InfoRow label="Shifts to accept" value={waitingShifts.length} />
            <InfoRow label="Active alerts" value={data.alerts.length} />
            <InfoRow label="Requests" value={data.requests.length} />
            <InfoRow label="Time records" value={data.timeRecordCount} />
            <Button component={RouterLink} href={paths.facilityAdmin.staff.details(person._id)} variant="outlined" color="inherit" sx={{ mt: 2 }}>
              View profile
            </Button>
          </CardContent>
        </Card>
        {renderPhone()}
      </Box>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <PageHeader
        title="Mobile preview"
        description="Preview what an employee sees on their phone, and try their actions."
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={<StaffSelect options={staff.options} value={staff.staffId} onChange={staff.onChange} />}
      />
      {renderContent()}
      {timeOffShift && <TimeOffDialog staffId={staff.staffId} item={timeOffShift} onClose={() => setTimeOffShift(null)} />}
      {timeLogShift && <LogTimeDialog staffId={staff.staffId} item={timeLogShift} onClose={() => setTimeLogShift(null)} />}
    </DashboardContent>
  );
}
