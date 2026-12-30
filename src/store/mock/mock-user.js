import { ROLES } from 'src/constants/roles';

export const MOCK_SUPER_ADMIN = {
  basicInfo: { _id: 'super-admin', name: 'Super Admin', email: 'superadmin@staffassure.com', phone: '', photoURL: '' },
  role: ROLES.SUPER_ADMIN,
  token: 'mock-super-admin-token',
};

export const MOCK_PASSWORD = 'Admin@123';

export const MOCK_VERIFICATION_CODE = '123456';

export const MOCK_RESET_TOKEN = 'mock-reset-token';
