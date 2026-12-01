import { NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import RoleBadge from './RoleBadge.jsx'

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()

  return (
    <header className="navbar">
      <span className="brand">🔐 Central Auth</span>
      {user && (
        <nav>
          <NavLink to="/profile">My profile</NavLink>
          {isAdmin && <NavLink to="/users">Users</NavLink>}
          <RoleBadge roles={user.roles} />
          <button className="btn btn-outline" onClick={logout}>Sign out</button>
        </nav>
      )}
    </header>
  )
}
