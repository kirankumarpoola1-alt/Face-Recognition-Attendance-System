import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import RegisterFace from './pages/RegisterFace'
import LiveAttendance from './pages/LiveAttendance'
import AttendanceLog from './pages/AttendanceLog'
import Analytics from './pages/Analytics'
import Timetable from './pages/Timetable'
import Layout from './components/Layout'

function PrivateRoute({ children }) {
  const { admin, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          border: '3px solid var(--gold)',
          borderTopColor: 'transparent',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 16px'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: 'var(--text2)', fontFamily: 'Share Tech Mono', letterSpacing: '0.1em', fontSize: 12 }}>
          AUTHENTICATING...
        </p>
      </div>
    </div>
  )
  return admin ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { admin } = useAuth()
  return !admin ? children : <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"  element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"     element={<Dashboard />} />
            <Route path="students"      element={<Students />} />
            <Route path="register-face" element={<RegisterFace />} />
            <Route path="live"          element={<LiveAttendance />} />
            <Route path="logs"          element={<AttendanceLog />} />
            <Route path="analytics"     element={<Analytics />} />
            <Route path="timetable"     element={<Timetable />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
