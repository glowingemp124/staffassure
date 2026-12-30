import storage from 'redux-persist/lib/storage';
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { FLUSH, PAUSE, PURGE, PERSIST, REGISTER, REHYDRATE, persistStore, persistReducer } from 'redux-persist';

import { baseApi } from './api/base-api';
import { walletsApi } from './Reducer/wallets-api';
import userReducer, { logout } from './slices/userSlice';
import { categoriesApi } from './Reducer/categories-api';

const apis = [baseApi, walletsApi, categoriesApi];

const resetApisOnLogout = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (logout.match(action)) {
    apis.forEach((api) => storeApi.dispatch(api.util.resetApiState()));
  }
  return result;
};

export const store = configureStore({
  reducer: {
    ...Object.fromEntries(apis.map((api) => [api.reducerPath, api.reducer])),
    user: persistReducer({ key: 'root', storage, whitelist: ['user'] }, userReducer),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }).concat(resetApisOnLogout, ...apis.map((api) => api.middleware)),
});

export const persistor = persistStore(store);

setupListeners(store.dispatch);
