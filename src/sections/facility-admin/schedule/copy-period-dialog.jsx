import LoadingButton from '@mui/lab/LoadingButton';

import { pluralize } from 'src/utils/facility';
import { handleApiError } from 'src/utils/errorHandler';

import { useCopyPeriodMutation } from 'src/store/api/facility-admin-api';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

export function CopyPeriodDialog({ open, onClose }) {
  const [copyPeriod, { isLoading }] = useCopyPeriodMutation();

  const handleCopy = async () => {
    try {
      const { count } = await copyPeriod().unwrap();
      if (count) toast.success(`${pluralize(count, 'draft')} added to the next pay period`);
      else toast.info('Nothing to copy. The next pay period has no matching open positions.');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title="Copy to next pay period?"
      content="Open positions in the next pay period are filled with whoever works them in this one, as drafts. Conflicts, overtime and filled positions are skipped."
      action={
        <LoadingButton variant="contained" color="primary" loading={isLoading} onClick={handleCopy}>
          Copy
        </LoadingButton>
      }
    />
  );
}
