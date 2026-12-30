import { createApi } from '@reduxjs/toolkit/query/react';

import { createCustomFetchBaseQuery } from '../baseQuery';

export const API_TAGS = {
  FACILITY: 'Facility',
  INVITATION: 'Invitation',
  OPERATIONS: 'Operations',
  ACTIVITY: 'Activity',
  PROFILE: 'Profile',
  WORKFORCE: 'Workforce',
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: Object.values(API_TAGS),
  endpoints: () => ({}),
});
