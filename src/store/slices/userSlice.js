import { createSlice } from '@reduxjs/toolkit';

const withDisplayInfo = (user) => ({ ...user, displayName: user.basicInfo?.name ?? '', photoURL: user.basicInfo?.photoURL ?? '' });

const userSlice = createSlice({
  name: 'user',
  initialState: { user: null },
  reducers: {
    setUser: (state, action) => {
      state.user = withDisplayInfo(action.payload);
    },
    updateBasicInfo: (state, action) => {
      state.user = withDisplayInfo({ ...state.user, basicInfo: { ...state.user.basicInfo, ...action.payload } });
    },
    logout: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, updateBasicInfo, logout } = userSlice.actions;

export const selectUser = (state) => state.user.user;

export default userSlice.reducer;
