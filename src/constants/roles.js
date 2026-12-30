export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  FACILITY_ADMIN: 'facility_admin',
  FACILITY_DIRECTOR: 'facility_director',
  FACILITY_SUPERVISOR: 'facility_supervisor',
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.FACILITY_ADMIN]: 'Facility Admin',
  [ROLES.FACILITY_DIRECTOR]: 'Facility Director',
  [ROLES.FACILITY_SUPERVISOR]: 'Facility Supervisor',
};

export const FACILITY_ROLES = [ROLES.FACILITY_ADMIN, ROLES.FACILITY_DIRECTOR, ROLES.FACILITY_SUPERVISOR];
