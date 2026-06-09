import { baseApi } from './baseApi'

export const patientsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPatients: builder.query({
      query: ({ skip = 0, limit = 20 } = {}) =>
        `/api/v1/patients?skip=${skip}&limit=${limit}`,
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Patient', id })), { type: 'Patient', id: 'LIST' }]
          : [{ type: 'Patient', id: 'LIST' }],
    }),
    getPatientById: builder.query({
      query: (id) => `/api/v1/patients/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Patient', id }],
    }),
    createPatient: builder.mutation({
      query: (body) => ({ url: '/api/v1/patients', method: 'POST', body }),
      invalidatesTags: [{ type: 'Patient', id: 'LIST' }],
    }),
    updatePatient: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/v1/patients/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_result, _err, { id }) => [{ type: 'Patient', id }],
    }),
    deletePatient: builder.mutation({
      query: (id) => ({ url: `/api/v1/patients/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Patient', id: 'LIST' }],
    }),
  }),
})

export const {
  useGetPatientsQuery,
  useGetPatientByIdQuery,
  useCreatePatientMutation,
  useUpdatePatientMutation,
  useDeletePatientMutation,
} = patientsApi
