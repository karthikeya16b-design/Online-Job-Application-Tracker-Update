import { createSlice } from '@reduxjs/toolkit';

const tokenFromStorage = localStorage.getItem('jobtrack_token');
let userFromStorage = null;
try {
  const savedUser = localStorage.getItem('jobtrack_user');
  if (savedUser) userFromStorage = JSON.parse(savedUser);
} catch {
  userFromStorage = null;
}

const initialState = {
  token: tokenFromStorage || null,
  user: userFromStorage,
  isAuthenticated: Boolean(tokenFromStorage),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.isAuthenticated = true;
      localStorage.setItem('jobtrack_token', token);
      localStorage.setItem('jobtrack_user', JSON.stringify(user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('jobtrack_token');
      localStorage.removeItem('jobtrack_user');
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('jobtrack_user', JSON.stringify(state.user));
    },
  },
});

export const { setCredentials, logout, updateUser } = authSlice.actions;
export default authSlice.reducer;
