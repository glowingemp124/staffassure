import Button from '@mui/material/Button';

import { getErrorMessage } from 'src/utils/get-error-msg';

import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';

export function ErrorContent({ error, onRetry, title = 'Unable to load data', sx }) {
  return (
    <EmptyContent
      filled
      title={title}
      description={getErrorMessage(error)}
      action={
        onRetry && (
          <Button variant="outlined" onClick={onRetry} startIcon={<Iconify icon="solar:refresh-bold" />} sx={{ mt: 3 }}>
            Try again
          </Button>
        )
      }
      sx={{ py: 10, ...sx }}
    />
  );
}
