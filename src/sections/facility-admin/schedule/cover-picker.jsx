import { useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Collapse from '@mui/material/Collapse';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useBoolean } from 'src/hooks/use-boolean';

import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';

import { varAlpha } from 'src/theme/styles';
import { EMPLOYMENT_TYPE_LABELS } from 'src/constants/workforce';
import { useGetShiftCoverQuery, useAssignShiftMutation } from 'src/store/api/facility-admin-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { InfoRow } from 'src/components/info-row';
import { EmptyContent } from 'src/components/empty-content';
import { ErrorContent } from 'src/components/error-content';
import { InitialsAvatar } from 'src/components/initials-avatar';

import { useFacilityAccess } from 'src/auth/hooks';

export function CoverPicker({ slot, summary, onBack, onDone }) {
  const { canManage, canDecideOvertime } = useFacilityAccess();
  const { data, error, isLoading, refetch } = useGetShiftCoverQuery(slot.id, { refetchOnMountOrArgChange: true });
  const [assign, { isLoading: isSaving }] = useAssignShiftMutation();
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');
  const unavailable = useBoolean();

  const canProposeOvertime = !slot.staff;

  const overtimeLabel = canDecideOvertime ? 'Request overtime' : 'Send to director';
  const overtimeSentMessage = canDecideOvertime ? 'Overtime added. Approve or decline it from Overtime.' : 'Overtime sent to the director';
  const draftSavedMessage = (name) => (canManage ? `${name} added as a draft` : `${name} added as a draft for the Facility Admin to publish`);

  const handleAssign = async () => {
    try {
      const { isOvertime } = await assign({ id: slot.id, staffId: selected._id, reason }).unwrap();
      toast.success(isOvertime ? overtimeSentMessage : draftSavedMessage(selected.name));
      onDone();
    } catch (assignError) {
      handleApiError(assignError);
    }
  };

  const renderPerson = (person) => {
    const isSelected = selected?._id === person._id;

    return (
      <ButtonBase
        key={person._id}
        aria-pressed={isSelected}
        disabled={person.isOvertime && !canProposeOvertime}
        onClick={() => setSelected(person)}
        sx={{
          p: 1,
          gap: 1.5,
          width: 1,
          borderRadius: 1.25,
          textAlign: 'left',
          border: '1px solid',
          justifyContent: 'flex-start',
          borderColor: isSelected ? 'primary.main' : 'transparent',
          bgcolor: (theme) => (isSelected ? varAlpha(theme.vars.palette.primary.mainChannel, 0.08) : 'transparent'),
          '&:hover': { bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08) },
          '&.Mui-disabled': { opacity: 0.48 },
        }}
      >
        <InitialsAvatar name={person.name} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {person.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {EMPLOYMENT_TYPE_LABELS[person.employmentType]}, {person.weekHours}h to {person.nextWeekHours}h this week
            {person.prefersShift && ', prefers this shift'}
          </Typography>
        </Box>
        {person.isOvertime && (
          <Label color="secondary" sx={{ flexShrink: 0 }}>
            Overtime
          </Label>
        )}
      </ButtonBase>
    );
  };

  const renderList = () => {
    if (isLoading) return <Skeleton variant="rounded" height={240} />;
    if (error) return <ErrorContent error={error} onRetry={refetch} />;

    return (
      <>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {pluralize(data.eligible.length, 'person', 'people')} available
        </Typography>
        {data.eligible.length ? (
          <Stack spacing={0.5} sx={{ mx: -1, maxHeight: 300, overflowY: 'auto' }}>
            {data.eligible.map(renderPerson)}
          </Stack>
        ) : (
          <EmptyContent title="No one is available" description="Everyone with this qualification is already scheduled or off." sx={{ py: 3 }} />
        )}

        {!!data.unavailable.length && (
          <>
            <Button size="small" color="inherit" aria-expanded={unavailable.value} onClick={unavailable.onToggle} sx={{ mt: 1, ml: -0.5 }}>
              {unavailable.value ? 'Hide' : 'Show'} {data.unavailable.length} unavailable
            </Button>
            <Collapse in={unavailable.value} unmountOnExit>
              {data.unavailable.map(({ _id, name, blockReason }) => (
                <InfoRow key={_id} label={name} value={blockReason} />
              ))}
            </Collapse>
          </>
        )}
      </>
    );
  };

  return (
    <>
      <DialogContent>
        {summary}
        {renderList()}
        {selected?.isOvertime && (
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Alert severity="info">This goes over the weekly hours limit, so {canDecideOvertime ? 'you' : 'the Facility Director'} will need to approve it.</Alert>
            <TextField fullWidth label="Reason for overtime" value={reason} onChange={(event) => setReason(event.target.value)} />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onBack}>
          {slot.staff ? 'Back' : 'Cancel'}
        </Button>
        <LoadingButton variant="contained" color="primary" loading={isSaving} disabled={!selected || (selected.isOvertime && !reason.trim())} onClick={handleAssign}>
          {selected?.isOvertime ? overtimeLabel : 'Save draft'}
        </LoadingButton>
      </DialogActions>
    </>
  );
}
