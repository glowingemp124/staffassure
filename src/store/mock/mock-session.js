import { APP } from 'src/constants/app';
import { ROLES } from 'src/constants/roles';
import { AUTH_PORTALS } from 'src/constants/auth';
import { INVITATION_STATUS } from 'src/constants/facility';

import { db } from './mock-db';
import { MockApiError } from './mock-error';
import { MOCK_PASSWORD, MOCK_SUPER_ADMIN } from './mock-user';

const ACCOUNT_TOKEN_PREFIX = 'mock-account-token:';
const PEEK_TOKEN_PREFIX = 'mock-peek-token:';

export const toBasicInfo = ({ _id, name, email, phone = '', photoURL = '' }) => ({ _id, name, email, phone, photoURL });

const findAccount = (matches) => {
  const facility = db.facilities.find(({ accounts }) => accounts.some(matches));
  return facility && { facility, account: facility.accounts.find(matches) };
};

export const getPassword = (email) => (email === db.admin.email ? db.password : db.passwords[email] ?? MOCK_PASSWORD);

export const setPassword = (email, password) => {
  if (email === db.admin.email) db.password = password;
  else db.passwords[email] = password;
};

const findFacilityAdmin = ({ accounts }) => accounts.find(({ role, status }) => role === ROLES.FACILITY_ADMIN && status === INVITATION_STATUS.ACCEPTED);

const toFacilitySession = (facility, account, token) => ({ role: account.role, token, basicInfo: toBasicInfo(account), facility: { _id: facility._id, name: facility.name } });

/** Full Facility Admin access, but changes are logged under support rather than the admin's name. */
const getPeekSession = (facilityId) => {
  const facility = db.facilities.find(({ _id }) => _id === facilityId);
  const account = facility?.isActive && findFacilityAdmin(facility);
  return account ? { role: account.role, user: { ...account, name: `${APP.NAME} support` }, facility, isPeeking: true } : null;
};

export const startPeekSession = (facility) => {
  const account = facility.isActive && findFacilityAdmin(facility);
  if (!account) throw new MockApiError(409, 'You can peek into a facility once it is active');
  return toFacilitySession(facility, account, PEEK_TOKEN_PREFIX + facility._id);
};

export const getSession = (token) => {
  if (token === MOCK_SUPER_ADMIN.token) return { role: ROLES.SUPER_ADMIN, user: db.admin };
  if (token?.startsWith(PEEK_TOKEN_PREFIX)) return getPeekSession(token.slice(PEEK_TOKEN_PREFIX.length));

  const match = token?.startsWith(ACCOUNT_TOKEN_PREFIX) && findAccount(({ _id }) => token === ACCOUNT_TOKEN_PREFIX + _id);
  if (!match || !match.facility.isActive || match.account.status !== INVITATION_STATUS.ACCEPTED) return null;
  return { role: match.account.role, user: match.account, facility: match.facility };
};

export const signIn = ({ email, password, portal }) => {
  const isAdminPortal = portal === AUTH_PORTALS.ADMIN;

  if (email === db.admin.email && password === getPassword(email)) {
    if (!isAdminPortal) throw new MockApiError(403, 'This account can’t sign in here.');
    return { ...MOCK_SUPER_ADMIN, basicInfo: toBasicInfo(db.admin) };
  }

  const match = findAccount((account) => account.email === email);
  if (!match || password !== getPassword(email)) throw new MockApiError(401, 'Incorrect email or password');

  if (isAdminPortal) throw new MockApiError(403, 'This is a facility account. Use the facility sign-in page.');

  const { facility, account } = match;
  if (account.status !== INVITATION_STATUS.ACCEPTED) throw new MockApiError(403, 'Accept your invitation before signing in');
  if (!facility.isActive) throw new MockApiError(403, `This facility is deactivated. Contact ${APP.NAME} support.`);

  return toFacilitySession(facility, account, ACCOUNT_TOKEN_PREFIX + account._id);
};
