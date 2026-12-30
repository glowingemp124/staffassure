import { useRef } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, Navigate, useLocation } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { selectUser } from 'src/store/slices/userSlice';

import { getSignInPath } from '../utils';

export function ProtectedRoute({ children, allowedRoles }) {
  const user = useSelector(selectUser);
  const location = useLocation();
  const wasSignedIn = useRef(!!user);

  if (!user) {
    // Signing out always leads back to the dashboard; only a link opened while signed out is remembered.
    const state = wasSignedIn.current ? null : { from: `${location.pathname}${location.search}` };
    return <Navigate to={getSignInPath(allowedRoles)} replace state={state} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={paths.page403} replace />;
  }

  return children ?? <Outlet />;
}
