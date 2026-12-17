const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
]

function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '')
}

function parseAllowedOrigins() {
  const configured = [
    ...(process.env.CORS_ORIGINS || '').split(','),
    process.env.CLIENT_URL || '',
  ]
    .map(normalizeOrigin)
    .filter(Boolean)

  return configured.length > 0
    ? Array.from(new Set(configured))
    : DEFAULT_ALLOWED_ORIGINS
}

const allowedOrigins = parseAllowedOrigins()

/**
 * CORS options permitting requests from configured FoodCircle frontend origins.
 */
const corsOptions = {
  origin(origin, callback) {
    const normalized = normalizeOrigin(origin)
    if (!normalized || allowedOrigins.includes(normalized)) {
      return callback(null, true)
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`))
  },
  credentials: true,
}

module.exports = {
  allowedOrigins,
  corsOptions,
}
