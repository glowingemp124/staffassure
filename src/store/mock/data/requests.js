import { REQUEST_TYPES, REQUEST_STATUS } from 'src/constants/workforce';

/** Each request is matched to the first suitable shift from `daysAhead`, so the sample always looks current. */
export const MOCK_REQUESTS = [
  { type: REQUEST_TYPES.PICKUP, daysAhead: 2 },
  { type: REQUEST_TYPES.PTO, daysAhead: 5, reason: 'Family event' },
  { type: REQUEST_TYPES.SWAP, daysAhead: 3 },
  { type: REQUEST_TYPES.OVERTIME, daysAhead: 2, reason: 'No regular cover available' },
  { type: REQUEST_TYPES.OVERTIME, daysAhead: 4, reason: 'Keeps the unit at safe staffing', status: REQUEST_STATUS.APPROVED },
];
