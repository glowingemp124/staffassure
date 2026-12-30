import { useCallback } from 'react';

import { handleApiError } from 'src/utils/errorHandler';

import { useResendInvitationMutation } from 'src/store/api/super-admin-api';

import { toast } from 'src/components/snackbar';

export function useResendInvitation() {
  const [resendInvitation, { isLoading, originalArgs }] = useResendInvitationMutation();

  const resend = useCallback(
    async ({ _id, email }) => {
      try {
        await resendInvitation(_id).unwrap();
        toast.success(`Invitation resent to ${email}`);
      } catch (error) {
        handleApiError(error);
      }
    },
    [resendInvitation]
  );

  return { resend, resendingId: isLoading ? originalArgs : null };
}
