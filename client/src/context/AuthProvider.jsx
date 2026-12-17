import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
import {
  clearStoredAuthToken,
  fetchCurrentUser,
  getStoredAuthToken,
  isJwtExpired,
  loginUser,
  registerUser,
  setStoredAuthToken,
  setUnauthorizedHandler,
} from '../services'

function getInitialHasValidToken() {
  const token = getStoredAuthToken()
  if (!token) return false
  if (isJwtExpired(token)) {
    clearStoredAuthToken()
    return false
  }
  return true
}

/**
 * Provides centralized FoodCircle authentication state backed by server JWT verification.
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => getInitialHasValidToken())
  const [authError, setAuthError] = useState('')
  const [sessionNotice, setSessionNotice] = useState('')

  const clearAuthError = useCallback(() => {
    setAuthError('')
  }, [])

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('')
  }, [])

  const logout = useCallback((noticeMessage = '') => {
    clearStoredAuthToken()
    setUser(null)
    setAuthError('')
    setSessionNotice(typeof noticeMessage === 'string' ? noticeMessage : '')
  }, [])

  const refreshSession = useCallback(async () => {
    const token = getStoredAuthToken()
    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }

    if (isJwtExpired(token)) {
      clearStoredAuthToken()
      setUser(null)
      setSessionNotice('Your previous session expired. Please sign in again.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const response = await fetchCurrentUser()
      setUser(response?.user || null)
      setAuthError('')
    } catch (error) {
      clearStoredAuthToken()
      setUser(null)
      if (error?.status === 401 || error?.status === 403) {
        setSessionNotice(
          error?.message || 'Your session is no longer valid. Please sign in again.',
        )
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      logout(message || 'Your session has expired. Please sign in again.')
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  useEffect(() => {
    const token = getStoredAuthToken()
    if (!token || isJwtExpired(token)) {
      return undefined
    }

    let cancelled = false
    fetchCurrentUser()
      .then((response) => {
        if (cancelled) return
        setUser(response?.user || null)
        setAuthError('')
      })
      .catch((error) => {
        if (cancelled) return
        clearStoredAuthToken()
        setUser(null)
        if (error?.status === 401 || error?.status === 403) {
          setSessionNotice(
            error?.message || 'Your session is no longer valid. Please sign in again.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async ({ email, password, rememberMe = false }) => {
    setAuthError('')
    setSessionNotice('')
    try {
      const response = await loginUser({ email, password })
      if (response?.token) {
        setStoredAuthToken(response.token, Boolean(rememberMe))
      }
      setUser(response?.user || null)
      return response
    } catch (error) {
      const message = error?.message || 'Unable to sign in right now.'
      setAuthError(message)
      throw error
    }
  }, [])

  const register = useCallback(async (payload) => {
    setAuthError('')
    try {
      const response = await registerUser(payload)
      return response
    } catch (error) {
      const message = error?.message || 'Unable to register right now.'
      setAuthError(message)
      throw error
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user && user.isEmailVerified && user.accountStatus === 'active'),
      isLoading,
      authError,
      sessionNotice,
      login,
      register,
      logout,
      refreshSession,
      clearAuthError,
      clearSessionNotice,
    }),
    [
      user,
      isLoading,
      authError,
      sessionNotice,
      login,
      register,
      logout,
      refreshSession,
      clearAuthError,
      clearSessionNotice,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
