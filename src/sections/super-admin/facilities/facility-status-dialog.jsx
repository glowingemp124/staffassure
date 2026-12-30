import LoadingButton from '@mui/lab/LoadingButton';

import { handleApiError } from 'src/utils/errorHandler';

import { useUpdateFacilityStatusMutation } from 'src/store/api/super-admin-api';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

const DEACTIVATE = {
  title: 'Deactivate facility?',
  content: 'Sign-in and invitations will pause for this facility. Staff and schedules are kept.',
  action: 'Deactivate',
  success: 'Facility deactivated',
  color: 'error',
};

const REACTIVATE = {
  title: 'Reactivate facility?',
  content: 'Accepted accounts regain access and pending invitations resume.',
  action: 'Reactivate',
  success: 'Facility reactivated',
  color: 'primary',
};

export function FacilityStatusDialog({ facility, open, onClose }) {
  const [updateStatus, { isLoading }] = useUpdateFacilityStatusMutation();
  const { title, content, action, success, color } = facility.isActive ? DEACTIVATE : REACTIVATE;

  const handleConfirm = async () => {
    try {
      await updateStatus({ id: facility._id, isActive: !facility.isActive }).unwrap();
      toast.success(success);
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={title}
      content={content}
      action={
        <LoadingButton variant="contained" color={color} loading={isLoading} onClick={handleConfirm}>
          {action}
        </LoadingButton>
      }
    />
  );
}
