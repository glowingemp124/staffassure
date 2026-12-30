import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

export function BackToSignIn() {
  return (
    <Link
      component={RouterLink}
      href={paths.auth.jwt.signIn}
      color="text.secondary"
      variant="subtitle2"
      sx={{ mt: { xs: 2.5, sm: 4 }, gap: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <Iconify icon="eva:arrow-ios-back-fill" width={18} />
      Back to sign in
    </Link>
  );
}
