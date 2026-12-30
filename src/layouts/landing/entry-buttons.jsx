import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { selectUser } from 'src/store/slices/userSlice';

import { useHomePath } from 'src/auth/hooks';

/** Sign-in button, or a dashboard button for someone already signed in. Only the navbar passes `showAdmin`. */
export function EntryButtons({ size, primaryProps, showAdmin = false }) {
  const isSignedIn = !!useSelector(selectUser);
  const homePath = useHomePath();

  if (isSignedIn) {
    return (
      <Button component={RouterLink} href={homePath} size={size} variant="contained" color="primary" {...primaryProps}>
        Go to dashboard
      </Button>
    );
  }

  return (
    <>
      <Button component={RouterLink} href={paths.auth.jwt.signIn} size={size} variant="contained" color="primary" {...primaryProps}>
        Sign in
      </Button>
      {showAdmin && (
        <Button component={RouterLink} href={paths.auth.admin.signIn} size={size} color="inherit" sx={{ whiteSpace: 'nowrap' }}>
          Admin sign in
        </Button>
      )}
    </>
  );
}
