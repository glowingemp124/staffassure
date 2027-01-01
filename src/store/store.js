import storage from 'redux-persist/lib/storage';
import { isAnyOf, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { FLUSH, PAUSE, PURGE, PERSIST, REGISTER, REHYDRATE, persistStore, persistReducer } from 'redux-persist';

import { baseApi } from './api/base-api';
import { walletsApi } from './Reducer/wallets-api';
import userReducer, { logout, exitPeek, startPeek } from './slices/userSlice';
import { categoriesApi } from './Reducer/categories-api';

const apis = [baseApi, walletsApi, categoriesApi];

const isSessionChange = isAnyOf(logout, startPeek, exitPeek);

const resetApisOnSessionChange = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (isSessionChange(action)) {
    apis.forEach((api) => storeApi.dispatch(api.util.resetApiState()));
  }
  return result;
};

export const store = configureStore({
  reducer: {
    ...Object.fromEntries(apis.map((api) => [api.reducerPath, api.reducer])),
    user: persistReducer({ key: 'root', storage, whitelist: ['user', 'admin'] }, userReducer),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }).concat(resetApisOnSessionChange, ...apis.map((api) => api.middleware)),
});

export const persistor = persistStore(store);

setupListeners(store.dispatch);
