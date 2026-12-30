import Link from '@mui/material/Link';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { useAuthPortal } from 'src/auth/hooks';

export function BackToSignIn() {
  const portal = useAuthPortal();

  return (
    <Link
      component={RouterLink}
      href={portal.paths.signIn}
      color="text.secondary"
      variant="subtitle2"
      sx={{ mt: { xs: 2.5, sm: 4 }, gap: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <Iconify icon="eva:arrow-ios-back-fill" width={18} />
      Back to sign in
    </Link>
  );
}
