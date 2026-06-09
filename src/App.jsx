import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import ProtectedRoute from './components/ui/ProtectedRoute'
import AppShell from './components/layout/AppShell'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import PatientsPage from './pages/PatientsPage'
import PatientDetailPage from './pages/PatientDetailPage'
import ChatPage from './pages/ChatPage'

// Import service files to register RTK Query endpoints
import './services/authApi'
import './services/patientsApi'
import './services/imagesApi'
import './services/analysesApi'
import './services/chatApi'

function Protected({ children }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected */}
      <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/patients" element={<Protected><PatientsPage /></Protected>} />
      <Route path="/patients/:id" element={<Protected><PatientDetailPage /></Protected>} />
      <Route path="/chat" element={<Protected><ChatPage /></Protected>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
