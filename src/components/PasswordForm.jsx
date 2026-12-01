import { useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../AuthContext.jsx'

// "Set a password" (signed up with Google, no password yet) or "Change password".
// After setting one, the user can also sign in with email + password on the central login page.
export default function PasswordForm() {
  const { user, setUser } = useAuth()
  const hasPassword = (user.providers || []).includes('local')

  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setDone(null)
    if (password !== repeat) return setError('The two new passwords are not the same')

    setBusy(true)
    try {
      await api.setMyPassword(hasPassword ? current : null, password)
      setUser(await api.me())            // sign-in methods now include Email
      setCurrent(''); setPassword(''); setRepeat('')
      setDone(hasPassword
        ? 'Password changed.'
        : `Password set. You can now also sign in with ${user.email} and this password.`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form password-form" onSubmit={submit}>
      <h3>{hasPassword ? 'Change password' : 'Set a password'}</h3>
      {!hasPassword && (
        <p className="muted small">You sign in with Google. Add a password to also sign in with your email.</p>
      )}

      {hasPassword && (
        <label>Current password
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)}
                 autoComplete="current-password" required />
        </label>
      )}
      <label>New password (at least 8 characters)
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
               autoComplete="new-password" minLength={8} required />
      </label>
      <label>Repeat new password
        <input type="password" value={repeat} onChange={(e) => setRepeat(e.target.value)}
               autoComplete="new-password" minLength={8} required />
      </label>

      {error && <p className="error">{error}</p>}
      {done && <p className="success">{done}</p>}

      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? 'Saving…' : hasPassword ? 'Change password' : 'Set password'}
      </button>
    </form>
  )
}
