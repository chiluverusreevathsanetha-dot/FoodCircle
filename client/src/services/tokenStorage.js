const AUTH_TOKEN_KEY = 'foodcircle_auth_token'

function getSafeStorage(kind) {
  try {
    return typeof window !== 'undefined' ? window[kind] : null
  } catch {
    return null
  }
}

export function getStoredAuthToken() {
  const sessionStore = getSafeStorage('sessionStorage')
  const localStore = getSafeStorage('localStorage')

  const sessionToken = sessionStore?.getItem(AUTH_TOKEN_KEY)
  if (typeof sessionToken === 'string' && sessionToken.trim()) {
    return sessionToken.trim()
  }

  const localToken = localStore?.getItem(AUTH_TOKEN_KEY)
  if (typeof localToken === 'string' && localToken.trim()) {
    return localToken.trim()
  }

  return null
}

export function setStoredAuthToken(token, rememberMe = false) {
  clearStoredAuthToken()

  if (typeof token !== 'string' || !token.trim()) {
    return
  }

  const targetStore = rememberMe
    ? getSafeStorage('localStorage')
    : getSafeStorage('sessionStorage')

  targetStore?.setItem(AUTH_TOKEN_KEY, token.trim())
}

export function clearStoredAuthToken() {
  getSafeStorage('sessionStorage')?.removeItem(AUTH_TOKEN_KEY)
  getSafeStorage('localStorage')?.removeItem(AUTH_TOKEN_KEY)
}

/**
 * Checks JWT exp claim purely to discard obviously expired client tokens before boot verification.
 * Authorization and role checks always come from the backend server.
 */
export function isJwtExpired(token) {
  if (typeof token !== 'string' || !token.trim()) return true

  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true

    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      '=',
    )
    const payload = JSON.parse(atob(padded))
    if (typeof payload?.exp !== 'number') return false

    return payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}
