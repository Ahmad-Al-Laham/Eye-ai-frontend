import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  prepareHeaders: (headers, { getState }) => {
    const token =
      getState().auth?.token || localStorage.getItem('medai_token')
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Patient', 'Image', 'Analysis', 'Chat'],
  endpoints: () => ({}),
})
