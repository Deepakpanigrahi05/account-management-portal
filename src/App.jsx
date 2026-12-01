import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import CallbackPage from './pages/CallbackPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import UsersPage from './pages/UsersPage.jsx'

export default function App() {
  const { user, error } = useAuth()

  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/callback" element={<CallbackPage />} />
          <Route path="*" element={
            error ? <p className="error">{error}</p>
            : !user ? <p className="center muted">Redirecting to sign in…</p>
            : (
              <Routes>
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/users" element={<ProtectedRoute adminOnly><UsersPage /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/profile" replace />} />
              </Routes>
            )
          } />
        </Routes>
      </main>
    </>
  )
}
