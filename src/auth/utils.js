import { paths } from 'src/routes/paths';

import { ROLES } from 'src/constants/roles';

const ROLE_HOME = {
  [ROLES.SUPER_ADMIN]: paths.superAdmin.root,
  [ROLES.FACILITY_ADMIN]: paths.facilityAdmin.root,
  [ROLES.FACILITY_DIRECTOR]: paths.facilityDirector.root,
  [ROLES.FACILITY_SUPERVISOR]: paths.facilitySupervisor.root,
};

export const getSignInPath = (roles) => (roles.includes(ROLES.SUPER_ADMIN) ? paths.auth.admin.signIn : paths.auth.jwt.signIn);

export const getRoleHome = (role) => ROLE_HOME[role] ?? paths.page403;

/** Where to go from another role's page. Starting or leaving peek mode, or going back across it, moves an admin between the two. */
export const getOwnPagePath = (role, isPeeking) => {
  if (isPeeking) return getRoleHome(role);
  return role === ROLES.SUPER_ADMIN ? paths.superAdmin.facilities.root : paths.page403;
};

export const getPostLoginPath = (role, requestedPath) => {
  const home = getRoleHome(role);
  return requestedPath?.startsWith(home) ? requestedPath : home;
};
