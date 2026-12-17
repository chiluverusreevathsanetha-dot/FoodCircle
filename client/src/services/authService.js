import { apiClient } from './apiClient.js'

/**
 * Registers a new FoodCircle donor or receiver account (POST /api/v1/auth/register).
 */
export async function registerUser(payload) {
  const { data } = await apiClient.post('/auth/register', payload)
  return data
}

/**
 * Authenticates with email and password via POST /api/v1/auth/login.
 * Never stores passwords in browser storage.
 */
export async function loginUser({ email, password }) {
  const { data } = await apiClient.post('/auth/login', {
    email: typeof email === 'string' ? email.trim() : '',
    password,
  })
  return data
}

/**
 * Restores the authoritative user session from MongoDB using GET /api/v1/auth/me.
 */
export async function fetchCurrentUser() {
  const { data } = await apiClient.get('/auth/me')
  return data
}

/**
 * Verifies a user's email address using the cryptographic verification token (POST /api/v1/auth/verify-email).
 */
export async function verifyEmailToken(token) {
  const { data } = await apiClient.post('/auth/verify-email', {
    token: typeof token === 'string' ? token.trim() : '',
  })
  return data
}

/**
 * Sends a generic password recovery request (POST /api/v1/auth/forgot-password).
 */
export async function requestPasswordReset(email) {
  const { data } = await apiClient.post('/auth/forgot-password', {
    email: typeof email === 'string' ? email.trim() : '',
  })
  return data
}

/**
 * Resets account password using the time-limited reset token (POST /api/v1/auth/reset-password).
 */
export async function resetPassword({ token, newPassword }) {
  const { data } = await apiClient.post('/auth/reset-password', {
    token: typeof token === 'string' ? token.trim() : '',
    newPassword,
  })
  return data
}
