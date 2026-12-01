import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokenStore } from './api.js'
import { finishLogin, logoutEverywhere, readClaims, startLogin } from './oidc.js'

const AuthContext = createContext(null)

// Every page needs a signed-in user. Not signed in → straight to the central login.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loginMethod, setLoginMethod] = useState(null)   // local or google (from the access token)
  const [error, setError] = useState(null)

  const loadUser = useCallback(async () => {
    const tokens = tokenStore.get()
    setLoginMethod(readClaims(tokens.accessToken).login_method)
    setUser(await api.me())
  }, [])

  // Called by the /callback page with the code from the central login
  const completeLogin = useCallback(async (searchParams) => {
    const tokens = await finishLogin(searchParams)
    tokenStore.set(tokens)
    await loadUser()
    return tokens.returnTo
  }, [loadUser])

  useEffect(() => {
    if (window.location.pathname === '/callback') return            // the callback page finishes the sign-in
    if (tokenStore.get()) loadUser().catch((e) => setError(e.message))
    else startLogin(window.location.pathname + window.location.search)
  }, [loadUser])

  // Sign out of the central login, which signs the user out of every app
  const logout = useCallback(() => {
    const idToken = tokenStore.raw()?.idToken
    tokenStore.clear()
    setUser(null)
    logoutEverywhere(idToken)
  }, [])

  const isAdmin = Boolean(user?.roles?.includes('ROLE_ADMIN'))

  return (
    <AuthContext.Provider value={{ user, setUser, loginMethod, isAdmin, error, completeLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
