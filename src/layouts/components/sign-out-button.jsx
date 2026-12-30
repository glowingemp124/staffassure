import { useCallback } from 'react';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';

import { logout } from 'src/store/slices/userSlice';

import { toast } from 'src/components/snackbar';

export function SignOutButton({ onClose, ...other }) {
  const dispatch = useDispatch();

  const handleLogout = useCallback(() => {
    onClose?.();
    dispatch(logout());
    toast.success('Logged out successfully');
  }, [dispatch, onClose]);

  return (
    <Button fullWidth variant="soft" size="large" color="error" onClick={handleLogout} {...other}>
      Logout
    </Button>
  );
}
