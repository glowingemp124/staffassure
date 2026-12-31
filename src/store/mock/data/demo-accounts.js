import { MOCK_PASSWORD } from '../mock-user';
import { MOCK_FACILITIES } from './facilities';

/** One sign-in per facility role, offered on the sign-in page while the app runs on mock data. */
export const DEMO_ACCOUNTS = MOCK_FACILITIES[0].accounts.map(({ role, email }) => ({ role, email, password: MOCK_PASSWORD }));
