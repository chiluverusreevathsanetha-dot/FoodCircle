const crypto = require('crypto')

/**
 * Generates a cryptographically secure random hex token (default 256-bit / 32 bytes).
 */
function generateSecureToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString('hex')
}

/**
 * Computes a deterministic SHA-256 hex digest for storing or looking up opaque tokens.
 */
function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex')
}

module.exports = {
  generateSecureToken,
  hashToken,
}
