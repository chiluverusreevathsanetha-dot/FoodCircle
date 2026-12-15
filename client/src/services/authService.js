const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

async function postAuthJson(path, body, fallbackError, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
    body: JSON.stringify(body),
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    throw new Error(
      payload?.message || `${fallbackError} (status ${response.status}).`,
    )
  }

  return payload
}

/**
 * Sends login credentials to the ShareBite backend authentication endpoint.
 * Never persists passwords on the client.
 */
export function loginUser({ email, password, role, rememberMe }) {
  return postAuthJson(
    '/auth/login',
    {
      email: email.trim(),
      password,
      role,
      rememberMe: Boolean(rememberMe),
    },
    'Login failed',
    { credentials: 'include' },
  )
}

/**
 * Sends a password reset request to the ShareBite backend API.
 */
export function requestPasswordReset(email) {
  return postAuthJson(
    '/auth/forgot-password',
    { email: email.trim() },
    'Password reset request failed',
  )
}

/**
 * Submits a new password with a reset token to the ShareBite backend API.
 * Never persists passwords in browser storage.
 */
export function resetPassword({ token, password }) {
  return postAuthJson(
    '/auth/reset-password',
    {
      token: token || '',
      password,
    },
    'Password reset failed',
  )
}

/**
 * Sends a registration payload to the ShareBite backend API.
 * Never persists passwords on the client.
 */
export function registerUser(payload) {
  return postAuthJson(
    '/auth/register',
    payload,
    'Account registration failed',
  )
}

/**
 * Verifies a user's email address with a 6-digit OTP against the backend API.
 */
export function verifyEmailCode({ email, otp }) {
  return postAuthJson(
    '/auth/verify-email',
    {
      email: email?.trim() || '',
      otp,
    },
    'Email verification failed',
  )
}

/**
 * Requests a new email verification code from the backend API.
 */
export function resendVerificationCode(email) {
  return postAuthJson(
    '/auth/resend-verification',
    {
      email: email?.trim() || '',
    },
    'Resend verification code failed',
  )
}
