import { createSlice } from '@reduxjs/toolkit'

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    // keyed by patientId: { messages: [], isTyping: bool }
    sessions: {},
  },
  reducers: {
    addMessage: (state, action) => {
      const { patientId, message } = action.payload
      if (!state.sessions[patientId]) {
        state.sessions[patientId] = { messages: [], isTyping: false }
      }
      state.sessions[patientId].messages.push(message)
    },
    setTyping: (state, action) => {
      const { patientId, isTyping } = action.payload
      if (!state.sessions[patientId]) {
        state.sessions[patientId] = { messages: [], isTyping: false }
      }
      state.sessions[patientId].isTyping = isTyping
    },
    clearSession: (state, action) => {
      const { patientId } = action.payload
      delete state.sessions[patientId]
    },
    setMessages: (state, action) => {
      const { patientId, messages } = action.payload
      if (!state.sessions[patientId]) {
        state.sessions[patientId] = { messages: [], isTyping: false }
      }
      state.sessions[patientId].messages = messages
    },
  },
})

export const { addMessage, setTyping, clearSession, setMessages } = chatSlice.actions
export const selectChatSession = (patientId) => (state) =>
  state.chat.sessions[patientId] || { messages: [], isTyping: false }
export default chatSlice.reducer
