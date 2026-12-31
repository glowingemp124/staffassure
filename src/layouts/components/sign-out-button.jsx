import { useCallback } from 'react';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';

import { logout } from 'src/store/slices/userSlice';

export function SignOutButton({ onClose, ...other }) {
  const dispatch = useDispatch();

  const handleLogout = useCallback(() => {
    onClose?.();
    dispatch(logout());
  }, [dispatch, onClose]);

  return (
    <Button fullWidth variant="soft" size="large" color="error" onClick={handleLogout} {...other}>
      Logout
    </Button>
  );
}
