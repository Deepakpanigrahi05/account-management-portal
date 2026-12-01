import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { startLogin } from '../oidc.js'

// The central login sends the browser here: /callback?code=...&state=...
export default function CallbackPage() {
  const { completeLogin } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = useState(null)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return            // React StrictMode runs effects twice in development; a code works once
    started.current = true
    completeLogin(params)
      .then((returnTo) => navigate(returnTo === '/callback' ? '/' : returnTo, { replace: true }))
      .catch((e) => setError(e.message))
  }, [params, completeLogin, navigate])

  if (error) {
    return (
      <div className="card login-card">
        <p className="error">{error}</p>
        <button className="btn btn-primary" onClick={() => startLogin('/')}>Sign in again</button>
      </div>
    )
  }
  return <p className="center muted">Signing you in…</p>
}
