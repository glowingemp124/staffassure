import { fetchBaseQuery } from '@reduxjs/toolkit/query';

import { CONFIG } from 'src/config-global';

import { logout, exitPeek, selectUser, selectIsPeeking } from './slices/userSlice';

const httpBaseQuery = fetchBaseQuery({
  baseUrl: CONFIG.api.baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = selectUser(getState())?.token;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const sendRequest = async (...args) => {
  if (CONFIG.api.useMock) {
    const { mockBaseQuery } = await import('./mock/mock-base-query');
    return mockBaseQuery(...args);
  }
  return httpBaseQuery(...args);
};

const baseQuery = async (args, api, extraOptions) => {
  const result = await sendRequest(args, api, extraOptions);

  if (result.error?.status === 401 && selectUser(api.getState())) {
    api.dispatch(selectIsPeeking(api.getState()) ? exitPeek() : logout());
  }

  return result;
};

export const createCustomFetchBaseQuery = () => baseQuery;
