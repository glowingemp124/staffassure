import { paths } from 'src/routes/paths';

import { ROLES } from 'src/constants/roles';

const ROLE_HOME = {
  [ROLES.SUPER_ADMIN]: paths.superAdmin.root,
};

export const getRoleHome = (role) => ROLE_HOME[role] ?? paths.page403;

export const getPostLoginPath = (role, requestedPath) => {
  const home = getRoleHome(role);
  return requestedPath?.startsWith(home) ? requestedPath : home;
};
