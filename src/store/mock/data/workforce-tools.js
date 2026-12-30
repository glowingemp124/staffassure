import { STAFF_ROLES, ALERT_STATUS, EMPLOYMENT_TYPES } from 'src/constants/workforce';

/** Replies already given to the sample backup alert, in the order people were notified. */
export const MOCK_ALERT_REPLIES = [ALERT_STATUS.VOLUNTEERED, ALERT_STATUS.PASSED];

/** Employees who were invited but haven't accepted yet. */
export const MOCK_STAFF_INVITES = {
  'Willow Park': [
    { name: 'Harper Quinn', role: STAFF_ROLES.CNA, employmentType: EMPLOYMENT_TYPES.PART_TIME, credentialDays: 320, daysAgo: 2 },
    { name: 'Dev Anand', role: STAFF_ROLES.MED_TECH, employmentType: EMPLOYMENT_TYPES.FULL_TIME, credentialDays: 410, daysAgo: 1 },
  ],
  'Maple House': [{ name: 'Tessa Boyd', role: STAFF_ROLES.CNA, employmentType: EMPLOYMENT_TYPES.PRN, credentialDays: 200, daysAgo: 3 }],
};
