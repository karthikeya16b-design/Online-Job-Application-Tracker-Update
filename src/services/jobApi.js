import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const jobApi = createApi({
  reducerPath: 'jobApi',
  baseQuery,
  tagTypes: ['Applications', 'User'],
  endpoints: (builder) => ({
    // Auth endpoints
    register: builder.mutation({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),

    // Application endpoints
    getApplications: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.status && params.status !== 'All') queryParams.append('status', params.status);
        const queryStr = queryParams.toString();
        return queryStr ? `/applications?${queryStr}` : '/applications';
      },
      providesTags: ['Applications'],
    }),
    addApplication: builder.mutation({
      query: (applicationData) => ({
        url: '/applications',
        method: 'POST',
        body: applicationData,
      }),
      invalidatesTags: ['Applications'],
    }),
    updateApplication: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/applications/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: ['Applications'],
    }),
    deleteApplication: builder.mutation({
      query: (id) => ({
        url: `/applications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Applications'],
    }),

    // Third-party API proxy endpoint
    getJobVacancies: builder.query({
      query: ({ search = 'developer', location = '', limit = 20 } = {}) => {
        const queryParams = new URLSearchParams();
        if (search) queryParams.append('search', search);
        if (location) queryParams.append('location', location);
        queryParams.append('limit', limit);
        return `/jobs?${queryParams.toString()}`;
      },
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useGetApplicationsQuery,
  useAddApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useGetJobVacanciesQuery,
  useLazyGetJobVacanciesQuery,
} = jobApi;
