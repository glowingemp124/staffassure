import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

import { selectUser } from 'src/store/slices/userSlice';

import { getPostLoginPath } from '../utils';

export function GuestGuard({ children }) {
  const user = useSelector(selectUser);
  const location = useLocation();

  if (user) {
    return <Navigate to={getPostLoginPath(user.role, location.state?.from)} replace />;
  }

  return children;
}
