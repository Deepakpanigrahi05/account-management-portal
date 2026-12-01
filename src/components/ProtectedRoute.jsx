import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

// Pages for admins only: other users go to their profile (the API also answers 403 for them).
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAdmin } = useAuth()
  if (adminOnly && !isAdmin) return <Navigate to="/profile" replace />
  return children
}
