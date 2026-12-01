import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../AuthContext.jsx'
import RoleBadge from '../components/RoleBadge.jsx'
import ProviderBadges from '../components/ProviderBadges.jsx'

const ADMIN = 'ROLE_ADMIN'

// Admins only: invite people, give / remove the admin role, remove users.
// The backend checks every rule again (admin only, not yourself, never the last admin).
export default function UsersPage() {
  const { user: me } = useAuth()

  const [users, setUsers] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [inviteEmail, setInviteEmail] = useState('')

  useEffect(() => {
    api.users()
      .then(setUsers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Runs an action for one user and shows its error, if any
  const run = async (userId, action) => {
    setError(null)
    setBusyId(userId)
    try {
      await action()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const toggleAdmin = (u) => run(u.id, async () => {
    const roles = u.roles.includes(ADMIN) ? u.roles.filter((r) => r !== ADMIN) : [...u.roles, ADMIN]
    const updated = await api.setRoles(u.id, roles)
    setUsers((list) => list.map((x) => (x.id === u.id ? updated : x)))
  })

  const remove = (u) => {
    if (!window.confirm(`Remove ${u.name || u.email}? This cannot be undone.`)) return
    run(u.id, async () => {
      await api.deleteUser(u.id)
      setUsers((list) => list.filter((x) => x.id !== u.id))
    })
  }

  const invite = (event) => {
    event.preventDefault()
    run('invite', async () => {
      const invited = await api.invite(inviteEmail)
      setUsers((list) => [...list, invited])
      setInviteEmail('')
    })
  }

  if (loading) return <p className="muted">Loading users…</p>

  return (
    <div className="card">
      <h2>Users ({users.length})</h2>

      <form className="invite" onSubmit={invite}>
        <input type="email" placeholder="email@example.com" value={inviteEmail}
               onChange={(e) => setInviteEmail(e.target.value)} required aria-label="Email to invite" />
        <button className="btn btn-primary" type="submit" disabled={busyId === 'invite'}>
          {busyId === 'invite' ? 'Inviting…' : 'Invite user'}
        </button>
      </form>
      <p className="muted small">Invited people can sign up with this email (Google or a password). They start as USER.</p>

      {error && <p className="error">{error}</p>}

      <table className="users-table">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Sign-in methods</th><th>Role</th><th>Last login</th><th></th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name || '—'}</td>
              <td>{u.email || '—'}</td>
              <td>{u.pendingInvite ? <span className="badge badge-invited">Invited</span> : <ProviderBadges providers={u.providers} />}</td>
              <td><RoleBadge roles={u.roles} /></td>
              <td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : '—'}</td>
              <td className="actions">
                {u.id === me?.id ? (
                  <span className="muted small">You</span>
                ) : (
                  <>
                    {!u.pendingInvite && (
                      <button className="btn-role" onClick={() => toggleAdmin(u)} disabled={busyId === u.id}>
                        {u.roles.includes(ADMIN) ? 'Remove admin' : 'Make admin'}
                      </button>
                    )}
                    <button className="btn-remove" onClick={() => remove(u)} disabled={busyId === u.id}>
                      {u.pendingInvite ? 'Cancel invite' : 'Remove'}
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
