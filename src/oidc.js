// Sign-in through the central login (OAuth2 Authorization Code + PKCE), without a library.
//
//  1. startLogin():  send the browser to the central login (http://localhost:8081/oauth2/authorize)
//  2. The user signs in there (or is already signed in: single sign-on, no password)
//  3. The central login sends the browser back to /callback?code=...
//  4. finishLogin(): swap the code for tokens at /oauth2/token
//
// PKCE: we keep a random "verifier" and send only its SHA-256 "challenge"; a stolen code is useless without it.

const AUTH_SERVER = import.meta.env.VITE_AUTH_SERVER || 'http://localhost:8081'
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID || 'account-portal'
const REDIRECT_URI = `${window.location.origin}/callback`

const base64Url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const randomString = () => base64Url(crypto.getRandomValues(new Uint8Array(32)))
const sha256 = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

/** Step 1: go to the central login. returnTo = the page to show after signing in. */
export async function startLogin(returnTo = '/') {
  const state = randomString()
  const verifier = randomString()
  sessionStorage.setItem('oidc', JSON.stringify({ state, verifier, returnTo }))

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'openid profile email',
    state,
    code_challenge: base64Url(await sha256(verifier)),
    code_challenge_method: 'S256',
  })
  window.location.assign(`${AUTH_SERVER}/oauth2/authorize?${params}`)
}

/** Step 4: on /callback, swap the code for tokens. Returns { accessToken, idToken, expiresAt, returnTo }. */
export async function finishLogin(searchParams) {
  const saved = JSON.parse(sessionStorage.getItem('oidc') || '{}')
  sessionStorage.removeItem('oidc')

  if (searchParams.get('error')) throw new Error(searchParams.get('error_description') || searchParams.get('error'))
  if (!searchParams.get('code') || searchParams.get('state') !== saved.state) {
    throw new Error('Sign-in could not be verified. Please try again.')
  }

  const response = await fetch(`${AUTH_SERVER}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: searchParams.get('code'),
      redirect_uri: REDIRECT_URI,
      client_id: CLIENT_ID,
      code_verifier: saved.verifier,
    }),
  })
  if (!response.ok) throw new Error('The central login did not return a token. Please try again.')

  const tokens = await response.json()
  return {
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
    returnTo: saved.returnTo || '/',
  }
}

/** Sign out of the central login (ends single sign-on for every app), then come back here. */
export function logoutEverywhere(idToken) {
  const params = new URLSearchParams({ client_id: CLIENT_ID, post_logout_redirect_uri: `${window.location.origin}/` })
  if (idToken) params.set('id_token_hint', idToken)
  window.location.assign(`${AUTH_SERVER}/connect/logout?${params}`)
}

/** Reads the (non-secret) claims of a JWT, e.g. roles or login_method. */
export function readClaims(jwt) {
  const payload = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(decodeURIComponent(escape(atob(payload))))
}
