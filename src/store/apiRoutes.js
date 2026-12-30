const SUPER_ADMIN = '/super-admin';

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_CODE: '/auth/verify-code',
    RESET_PASSWORD: '/auth/reset-password',
    PROFILE: '/auth/profile',
    PROFILE_PHOTO: '/auth/profile/photo',
    CHANGE_PASSWORD: '/auth/change-password',
  },

  SUPER_ADMIN: {
    DASHBOARD: `${SUPER_ADMIN}/dashboard`,
    FACILITIES: `${SUPER_ADMIN}/facilities`,
    FACILITY_STATS: `${SUPER_ADMIN}/facilities/stats`,
    FACILITY_BY_ID: (id) => `${SUPER_ADMIN}/facilities/${id}`,
    FACILITY_STATUS: (id) => `${SUPER_ADMIN}/facilities/${id}/status`,
    INVITATIONS: `${SUPER_ADMIN}/invitations`,
    INVITATION_RESEND: (id) => `${SUPER_ADMIN}/invitations/${id}/resend`,
    OPERATIONS: `${SUPER_ADMIN}/operations`,
    OPERATIONS_BY_FACILITY: (id) => `${SUPER_ADMIN}/operations/${id}`,
    ACTIVITY: `${SUPER_ADMIN}/activity`,
  },

  WALLETS: '/wallets',
  WALLETS_BY_ID: (id) => `/wallets/${id}`,

  CATEGORIES: '/categories',
  CATEGORIES_BY_ID: (id) => `/categories/${id}`,
};
