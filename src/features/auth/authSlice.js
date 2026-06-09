import { createSlice } from '@reduxjs/toolkit'

const token = localStorage.getItem('medai_token')

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: token || null,
    user: null,
    isAuthenticated: !!token,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.token = action.payload.token
      state.user = action.payload.user
      state.isAuthenticated = true
    },
    clearCredentials: (state) => {
      state.token = null
      state.user = null
      state.isAuthenticated = false
    },
  },
})

export const { setCredentials, clearCredentials } = authSlice.actions
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectCurrentUser = (state) => state.auth.user
export const selectToken = (state) => state.auth.token
export default authSlice.reducer
