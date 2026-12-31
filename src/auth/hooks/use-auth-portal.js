import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';

import { CONFIG } from 'src/config-global';
import { AUTH_PORTALS } from 'src/constants/auth';

const PORTALS = {
  [AUTH_PORTALS.FACILITY]: { id: AUTH_PORTALS.FACILITY, paths: paths.auth.jwt, prefill: { email: '', password: '' } },
  [AUTH_PORTALS.ADMIN]: { id: AUTH_PORTALS.ADMIN, paths: paths.auth.admin, prefill: CONFIG.auth.prefill },
};

/** Facility teams and Super Admins have separate sign-in and password reset pages. */
export function useAuthPortal() {
  const isAdmin = usePathname().startsWith(`${paths.auth.admin.root}/`);
  return PORTALS[isAdmin ? AUTH_PORTALS.ADMIN : AUTH_PORTALS.FACILITY];
}
