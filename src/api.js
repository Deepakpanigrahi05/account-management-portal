// Calls our backend APIs with the access token from the central login.
// /api/** goes through the Vite proxy to http://localhost:8081 (see vite.config.js).
//
// The tokens are kept in sessionStorage (this tab only) until they expire (30 minutes).
// When they expire, the app simply signs in again: the central login still knows the user
// (single sign-on), so this is a quick redirect without a password.

import { startLogin } from './oidc.js'

const KEY = 'tokens'

export const tokenStore = {
  get() {
    try {
      const tokens = JSON.parse(sessionStorage.getItem(KEY))
      return tokens && tokens.expiresAt > Date.now() + 10_000 ? tokens : null   // expired = none
    } catch {
      return null
    }
  },
  /** The stored tokens even if expired (logout still needs the ID token). */
  raw() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY))
    } catch {
      return null
    }
  },
  set: (tokens) => sessionStorage.setItem(KEY, JSON.stringify(tokens)),
  clear: () => sessionStorage.removeItem(KEY),
}

const currentPage = () => window.location.pathname + window.location.search

async function request(path, options = {}) {
  const tokens = tokenStore.get()
  if (!tokens) {
    await startLogin(currentPage())          // leaves the page
    return new Promise(() => {})
  }

  const response = await fetch(path, {
    ...options,
    headers: { Accept: 'application/json', Authorization: `Bearer ${tokens.accessToken}`, ...options.headers },
  })

  if (response.status === 401) {            // token no longer valid (e.g. the backend restarted)
    tokenStore.clear()
    await startLogin(currentPage())
    return new Promise(() => {})
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`)
  return data
}

export const api = {
  me: () => request('/api/users/me'),
  users: () => request('/api/users'),
  user: (id) => request(`/api/users/${id}`),
  deleteUser: (id) => request(`/api/users/${id}`, { method: 'DELETE' }),
  // My own password: currentPassword is only needed when I already have one (204, no body)
  setMyPassword: (currentPassword, newPassword) => request('/api/users/me/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  }),
  // Admin: give roles (ROLE_USER is always kept) and invite people
  setRoles: (id, roles) => request(`/api/users/${id}/roles`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roles }),
  }),
  invite: (email) => request('/api/users/invitations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  }),
}
