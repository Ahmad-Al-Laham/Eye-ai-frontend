import { baseApi } from './baseApi'

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendMessage: builder.mutation({
      query: ({ patientId, message, analysis_id }) => ({
        url: `/api/v1/patients/${patientId}/chat`,
        method: 'POST',
        body: { message, ...(analysis_id && { analysis_id }) },
      }),
      invalidatesTags: (_result, _err, { patientId }) => [
        { type: 'Chat', id: `LIST-${patientId}` },
      ],
    }),
    getChatHistory: builder.query({
      query: ({ patientId, analysis_id } = {}) => {
        const params = analysis_id ? `?analysis_id=${analysis_id}` : ''
        return `/api/v1/patients/${patientId}/chat${params}`
      },
      providesTags: (_result, _err, { patientId }) => [
        { type: 'Chat', id: `LIST-${patientId}` },
      ],
    }),
    clearChat: builder.mutation({
      query: ({ patientId, analysis_id }) => {
        const params = analysis_id ? `?analysis_id=${analysis_id}` : ''
        return {
          url: `/api/v1/patients/${patientId}/chat${params}`,
          method: 'DELETE',
        }
      },
      invalidatesTags: (_result, _err, { patientId }) => [
        { type: 'Chat', id: `LIST-${patientId}` },
      ],
    }),
  }),
})

export const {
  useSendMessageMutation,
  useGetChatHistoryQuery,
  useClearChatMutation,
} = chatApi
