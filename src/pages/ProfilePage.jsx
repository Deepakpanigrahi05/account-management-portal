import { useAuth } from '../AuthContext.jsx'
import RoleBadge from '../components/RoleBadge.jsx'
import ProviderBadges from '../components/ProviderBadges.jsx'
import PasswordForm from '../components/PasswordForm.jsx'

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}

export default function ProfilePage() {
  const { user, loginMethod } = useAuth()

  return (
    <div className="card">
      <div className="profile-header">
        {user.pictureUrl
          ? <img className="avatar" src={user.pictureUrl} alt="" referrerPolicy="no-referrer" />
          : <div className="avatar avatar-placeholder">{(user.name || user.email || '?')[0].toUpperCase()}</div>}
        <div>
          <h2>{user.name || 'No name'}</h2>
          <p className="muted">{user.email}</p>
        </div>
      </div>

      <table className="details">
        <tbody>
          <tr><th>User ID</th><td>{user.id}</td></tr>
          <tr><th>Sign-in methods</th><td><ProviderBadges providers={user.providers} /></td></tr>
          <tr><th>Signed in now with</th><td><ProviderBadges providers={loginMethod ? [loginMethod] : []} /></td></tr>
          <tr><th>Email verified</th><td>{user.emailVerified ? 'Yes (confirmed by Google)' : 'No'}</td></tr>
          <tr><th>Role</th><td><RoleBadge roles={user.roles} /></td></tr>
          <tr><th>Signed up</th><td>{formatDate(user.createdAt)}</td></tr>
          <tr><th>Last login</th><td>{formatDate(user.lastLoginAt)}</td></tr>
        </tbody>
      </table>

      {user.email && <PasswordForm />}
    </div>
  )
}
