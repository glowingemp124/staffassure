import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@mui/material/Button';

import { logout, exitPeek, selectIsPeeking } from 'src/store/slices/userSlice';

export function SignOutButton({ onClose, ...other }) {
  const dispatch = useDispatch();
  const isPeeking = useSelector(selectIsPeeking);

  const handleLogout = useCallback(() => {
    onClose?.();
    dispatch(isPeeking ? exitPeek() : logout());
  }, [dispatch, isPeeking, onClose]);

  return (
    <Button fullWidth variant="soft" size="large" color="error" onClick={handleLogout} {...other}>
      {isPeeking ? 'Exit peek mode' : 'Logout'}
    </Button>
  );
}
