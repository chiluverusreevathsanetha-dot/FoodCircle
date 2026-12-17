const ApiError = require('../utils/ApiError')

/**
 * Handles requests that do not match any registered Express route.
 */
function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

/**
 * Centralized Express error handler ensuring clean JSON responses without leaking stack traces.
 */
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    const payload = {
      success: false,
      message: err.message,
    }
    if (err.errors && err.errors.length > 0) {
      payload.errors = err.errors
    }
    return res.status(err.statusCode).json(payload)
  }

  if (err?.message?.startsWith('Origin not allowed by CORS')) {
    return res.status(403).json({
      success: false,
      message: err.message,
    })
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    })
  }

  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request payload exceeds maximum allowed size.',
    })
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field'
    const message =
      duplicateField === 'email'
        ? 'An account with this email already exists.'
        : `Duplicate value provided for ${duplicateField}.`
    return res.status(409).json({
      success: false,
      message,
    })
  }

  if (err?.name === 'ValidationError') {
    const fieldErrors = Object.entries(err.errors || {}).map(([field, detail]) => ({
      field,
      message: detail.message,
    }))
    return res.status(400).json({
      success: false,
      message: fieldErrors[0]?.message || 'Validation failed.',
      errors: fieldErrors,
    })
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value provided for ${err.path || 'parameter'}.`,
    })
  }

  console.error('Unhandled server error:', err?.message || err)
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  })
}

module.exports = {
  notFoundHandler,
  errorHandler,
}
