import { createSlice } from '@reduxjs/toolkit';

const withDisplayInfo = (user) => ({ ...user, displayName: user.basicInfo?.name ?? '', photoURL: user.basicInfo?.photoURL ?? '' });

const userSlice = createSlice({
  name: 'user',
  initialState: { user: null, admin: null },
  reducers: {
    setUser: (state, action) => {
      state.user = withDisplayInfo(action.payload);
      state.admin = null;
    },
    /** Swaps in a facility session and keeps the admin's own one to return to. */
    startPeek: (state, action) => {
      state.admin = state.user;
      state.user = withDisplayInfo(action.payload);
    },
    exitPeek: (state) => {
      state.user = state.admin;
      state.admin = null;
    },
    updateBasicInfo: (state, action) => {
      state.user = withDisplayInfo({ ...state.user, basicInfo: { ...state.user.basicInfo, ...action.payload } });
    },
    logout: (state) => {
      state.user = null;
      state.admin = null;
    },
  },
});

export const { setUser, startPeek, exitPeek, updateBasicInfo, logout } = userSlice.actions;

export const selectUser = (state) => state.user.user;

export const selectIsPeeking = (state) => !!state.user.admin;

export default userSlice.reducer;
