import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '../services/baseApi'
import authReducer from '../features/auth/authSlice'
import chatReducer from '../features/chat/chatSlice'

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    chat: chatReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
})
