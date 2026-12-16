const ApiError = require('../utils/ApiError')
const { hashToken } = require('../utils/tokenUtils')

const ipRequestBuckets = new Map()
const emailCooldownMap = new Map()

function pruneExpiredBuckets(now, windowMs, cooldownMs) {
  if (ipRequestBuckets.size > 5000) {
    for (const [key, entry] of ipRequestBuckets.entries()) {
      if (now - entry.windowStart >= windowMs) {
        ipRequestBuckets.delete(key)
      }
    }
  }
  if (emailCooldownMap.size > 5000) {
    for (const [key, lastAt] of emailCooldownMap.entries()) {
      if (now - lastAt >= cooldownMs) {
        emailCooldownMap.delete(key)
      }
    }
  }
}

/**
 * Applies uniform per-IP rate limiting and per-email resend cooldown before database lookup
 * so repeated requests cannot enumerate whether an email address is registered.
 */
function passwordResetRateLimiter(req, res, next) {
  const now = Date.now()
  const parsedWindowMs = Number(process.env.PASSWORD_RESET_RATE_LIMIT_WINDOW_MS)
  const windowMs =
    Number.isFinite(parsedWindowMs) && parsedWindowMs > 0
      ? parsedWindowMs
      : 15 * 60 * 1000

  const parsedMax = Number(process.env.PASSWORD_RESET_RATE_LIMIT_MAX)
  const maxRequests =
    Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 10

  const rawCooldownSeconds = process.env.PASSWORD_RESET_COOLDOWN_SECONDS
  const parsedCooldown =
    rawCooldownSeconds !== undefined && rawCooldownSeconds !== ''
      ? Number(rawCooldownSeconds)
      : 60
  const cooldownMs =
    Number.isFinite(parsedCooldown) && parsedCooldown >= 0
      ? parsedCooldown * 1000
      : 60 * 1000

  pruneExpiredBuckets(now, windowMs, cooldownMs)

  const clientIp = req.ip || req.socket?.remoteAddress || 'unknown'
  const existingIpEntry = ipRequestBuckets.get(clientIp)
  if (!existingIpEntry || now - existingIpEntry.windowStart >= windowMs) {
    ipRequestBuckets.set(clientIp, { count: 1, windowStart: now })
  } else {
    if (existingIpEntry.count >= maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existingIpEntry.windowStart + windowMs - now) / 1000),
      )
      res.set('Retry-After', String(retryAfterSec))
      return next(
        new ApiError(
          429,
          'Too many password reset requests. Please try again later.',
        ),
      )
    }
    existingIpEntry.count += 1
  }

  const rawEmail = req.body && typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (rawEmail && cooldownMs > 0) {
    const emailKey = hashToken(rawEmail)
    const lastRequestedAt = emailCooldownMap.get(emailKey)
    if (lastRequestedAt && now - lastRequestedAt < cooldownMs) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((lastRequestedAt + cooldownMs - now) / 1000),
      )
      res.set('Retry-After', String(retryAfterSec))
      return next(
        new ApiError(
          429,
          'Please wait before requesting another password reset email.',
        ),
      )
    }
    emailCooldownMap.set(emailKey, now)
  }

  return next()
}

module.exports = {
  passwordResetRateLimiter,
}
