import { baseApi } from './baseApi'

export const imagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadImage: builder.mutation({
      query: ({ patientId, file }) => {
        const formData = new FormData()
        formData.append('file', file)
        return {
          url: `/api/v1/patients/${patientId}/images`,
          method: 'POST',
          body: formData,
        }
      },
      invalidatesTags: (_result, _err, { patientId }) => [
        { type: 'Image', id: `LIST-${patientId}` },
      ],
    }),
    getImages: builder.query({
      query: (patientId) => `/api/v1/patients/${patientId}/images`,
      providesTags: (_result, _err, patientId) => [
        { type: 'Image', id: `LIST-${patientId}` },
      ],
    }),
    deleteImage: builder.mutation({
      query: ({ patientId, imageId }) => ({
        url: `/api/v1/patients/${patientId}/images/${imageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, { patientId }) => [
        { type: 'Image', id: `LIST-${patientId}` },
      ],
    }),
  }),
})

export const {
  useUploadImageMutation,
  useGetImagesQuery,
  useDeleteImageMutation,
} = imagesApi
