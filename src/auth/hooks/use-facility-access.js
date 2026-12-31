import { useSelector } from 'react-redux';

import { paths } from 'src/routes/paths';

import { ROLES } from 'src/constants/roles';
import { selectUser } from 'src/store/slices/userSlice';
import { useGetTaskCountsQuery } from 'src/store/api/facility-admin-api';

const ROLE_PATHS = {
  [ROLES.FACILITY_ADMIN]: paths.facilityAdmin,
  [ROLES.FACILITY_DIRECTOR]: paths.facilityDirector,
  [ROLES.FACILITY_SUPERVISOR]: paths.facilitySupervisor,
};

/** What the signed-in facility role may do, and that role's own paths. Pages a role can't open have no path. */
export function useFacilityAccess() {
  const role = useSelector(selectUser)?.role;
  const { data: counts } = useGetTaskCountsQuery(undefined, { skip: !ROLE_PATHS[role] });

  const isAdmin = role === ROLES.FACILITY_ADMIN;
  const isAllowed = (permission) => isAdmin || (role === ROLES.FACILITY_SUPERVISOR && !!counts?.permissions[permission]);

  return {
    counts,
    paths: ROLE_PATHS[role],
    canManage: isAdmin,
    canRecordCallOuts: isAllowed('callOuts'),
    canDecideRequests: isAllowed('decisions'),
    canDecideOvertime: role === ROLES.FACILITY_DIRECTOR,
  };
}
