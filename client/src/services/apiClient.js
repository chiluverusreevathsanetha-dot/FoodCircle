import axios from 'axios'
import { getStoredAuthToken } from './tokenStorage.js'

const DEFAULT_API_BASE_URL = 'http://localhost:5000/api/v1'
const PUBLIC_AUTH_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/verify-email',
  '/auth/forgot-password',
  '/auth/reset-password',
])

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

let unauthorizedHandler = null

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : null
}

export class ApiClientError extends Error {
  constructor(
    message,
    {
      status = 0,
      errors = [],
      isNetworkError = false,
      isTimeout = false,
    } = {},
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.errors = Array.isArray(errors) ? errors : []
    this.isNetworkError = isNetworkError
    this.isTimeout = isTimeout
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredAuthToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response) {
      const { status, data } = error.response
      const requestUrl = String(error.config?.url || '')
      const isPublicAuthAttempt = Array.from(PUBLIC_AUTH_PATHS).some((path) =>
        requestUrl.includes(path),
      )

      if (status === 401 && !isPublicAuthAttempt && unauthorizedHandler) {
        unauthorizedHandler('Your session has expired. Please sign in again.')
      }

      const fallback = `Request failed with status ${status}.`
      return Promise.reject(
        new ApiClientError(data?.message || fallback, {
          status,
          errors: data?.errors || [],
        }),
      )
    }

    const isTimeout = error?.code === 'ECONNABORTED'
    return Promise.reject(
      new ApiClientError(
        isTimeout
          ? 'The server took too long to respond. Please try again.'
          : 'Unable to reach the FoodCircle backend server. Check that the API server is running.',
        {
          isNetworkError: true,
          isTimeout,
        },
      ),
    )
  },
)
