import { baseApi } from './baseApi'

export const analysesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    runAnalysis: builder.mutation({
      query: ({ patientId, image_id }) => ({
        url: `/api/v1/patients/${patientId}/analyses`,
        method: 'POST',
        body: { image_id },
      }),
      invalidatesTags: (_result, _err, { patientId }) => [
        { type: 'Analysis', id: `LIST-${patientId}` },
      ],
    }),
    getAnalyses: builder.query({
      query: (patientId) => `/api/v1/patients/${patientId}/analyses`,
      providesTags: (_result, _err, patientId) => [
        { type: 'Analysis', id: `LIST-${patientId}` },
      ],
    }),
    getAnalysisById: builder.query({
      query: ({ patientId, analysisId }) =>
        `/api/v1/patients/${patientId}/analyses/${analysisId}`,
      providesTags: (_result, _err, { analysisId }) => [
        { type: 'Analysis', id: analysisId },
      ],
    }),
  }),
})

export const {
  useRunAnalysisMutation,
  useGetAnalysesQuery,
  useGetAnalysisByIdQuery,
} = analysesApi
