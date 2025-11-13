import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Get the API base URL from environment variables or default to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: 'include', // Include cookies for authentication
    prepareHeaders: (headers) => {
      // Add any additional headers here if needed
      return headers;
    },
  }),
  tagTypes: ['Categories', 'Questions', 'Assessments', 'User'],
  endpoints: () => ({}),
});
