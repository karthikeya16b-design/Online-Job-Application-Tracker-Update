import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { jobApi } from '../services/jobApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [jobApi.reducerPath]: jobApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(jobApi.middleware),
});

export default store;
