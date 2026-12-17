const ApiError = require('../utils/ApiError')

/**
 * Sets defensive HTTP response headers for the FoodCircle API without requiring extra dependencies.
 */
function securityHeadersMiddleware(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site')
  res.setHeader('X-DNS-Prefetch-Control', 'off')
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')

  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=15552000; includeSubDomains',
    )
  }

  return next()
}

function containsUnsafeMongoKey(value, depth = 0) {
  if (depth > 15 || value === null || typeof value !== 'object') {
    return false
  }

  if (Array.isArray(value)) {
    return value.some((item) => containsUnsafeMongoKey(item, depth + 1))
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      return true
    }
    if (containsUnsafeMongoKey(value[key], depth + 1)) {
      return true
    }
  }

  return false
}

/**
 * Blocks MongoDB operator/dot-path injection keys (e.g., $gt, $ne, $where) in request payloads and queries.
 */
function rejectNoSqlInjectionKeys(req, _res, next) {
  if (
    containsUnsafeMongoKey(req.body) ||
    containsUnsafeMongoKey(req.query) ||
    containsUnsafeMongoKey(req.params)
  ) {
    return next(
      new ApiError(
        400,
        'Request contains disallowed field operators or key characters.',
      ),
    )
  }

  return next()
}

module.exports = {
  securityHeadersMiddleware,
  rejectNoSqlInjectionKeys,
}
