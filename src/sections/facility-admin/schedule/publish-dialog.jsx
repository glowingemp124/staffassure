import LoadingButton from '@mui/lab/LoadingButton';

import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';

import { usePublishScheduleMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

export function PublishDialog({ open, onClose, draftCount }) {
  const [publish, { isLoading }] = usePublishScheduleMutation();

  const handlePublish = async () => {
    try {
      const { count } = await publish().unwrap();
      toast.success(`${pluralize(count, 'shift')} published`);
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title="Publish schedule?"
      content={`${pluralize(draftCount, 'draft')} across all weeks will become final. Open positions and pending overtime stay as they are.`}
      action={
        <LoadingButton variant="contained" color="primary" loading={isLoading} onClick={handlePublish}>
          Publish
        </LoadingButton>
      }
    />
  );
}
