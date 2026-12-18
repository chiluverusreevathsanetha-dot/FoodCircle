const net = require('net')
const path = require('path')
require('dotenv').config({
  path: path.resolve(__dirname, '.env'),
  quiet: true,
})

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const { allowedOrigins, corsOptions } = require('./config/corsOptions')
const { connectDatabase } = require('./config/db')
const {
  errorHandler,
  notFoundHandler,
} = require('./middleware/errorMiddleware')
const {
  securityHeadersMiddleware,
  rejectNoSqlInjectionKeys,
} = require('./middleware/securityMiddleware')
const authRoutes = require('./routes/authRoutes')
const organizationRoutes = require('./routes/organizationRoutes')
const adminRoutes = require('./routes/adminRoutes')
const donationRoutes = require('./routes/donationRoutes')
const requirementRoutes = require('./routes/requirementRoutes')
const matchingRoutes = require('./routes/matchingRoutes')
const requestRoutes = require('./routes/requestRoutes')
const pickupRoutes = require('./routes/pickupRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const {
  startDonationExpiryScheduler,
  stopDonationExpiryScheduler,
} = require('./services/donationExpiryService')

const SAFE_TRUST_PROXY_PRESETS = new Set([
  'loopback',
  'linklocal',
  'uniquelocal',
])

function isValidTrustedProxyEntry(entry) {
  const lower = entry.toLowerCase()
  if (SAFE_TRUST_PROXY_PRESETS.has(lower)) {
    return true
  }

  const [ipPart, prefixPart, ...extra] = entry.split('/')
  if (extra.length > 0) {
    return false
  }

  const ipVersion = net.isIP(ipPart)
  if (!ipVersion) {
    return false
  }

  if (prefixPart === undefined) {
    return true
  }

  if (!/^\d+$/.test(prefixPart)) {
    return false
  }

  const prefix = Number(prefixPart)
  if (ipVersion === 4) {
    return prefix >= 1 && prefix <= 32
  }
  return prefix >= 1 && prefix <= 128
}

function resolveTrustProxySetting(rawValue, nodeEnv) {
  const effectiveRaw =
    rawValue === undefined && nodeEnv === undefined
      ? process.env.TRUST_PROXY
      : rawValue
  const effectiveEnv =
    nodeEnv === undefined ? process.env.NODE_ENV : nodeEnv
  const normalized =
    typeof effectiveRaw === 'string' ? effectiveRaw.trim() : ''

  if (!normalized) {
    // Behind a typical single reverse proxy in production; disabled locally.
    return effectiveEnv === 'production' ? 1 : false
  }

  const lower = normalized.toLowerCase()
  if (lower === 'false' || lower === '0') {
    return false
  }

  if (lower === 'true' || normalized === '*') {
    throw new Error(
      'Unsafe TRUST_PROXY value: "true" and "*" blindly trust arbitrary forwarded headers. Use a hop count (e.g. "1") or explicit proxy presets/CIDRs.',
    )
  }

  if (/^[1-9]\d*$/.test(normalized)) {
    const hops = Number(normalized)
    if (!Number.isSafeInteger(hops) || hops > 10) {
      throw new Error(
        'Invalid TRUST_PROXY hop count. Use an integer between 1 and 10.',
      )
    }
    return hops
  }

  const entries = normalized
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

  if (entries.length === 0) {
    throw new Error('Invalid TRUST_PROXY configuration: value is empty.')
  }

  for (const entry of entries) {
    if (!isValidTrustedProxyEntry(entry)) {
      throw new Error(
        `Invalid or unsafe TRUST_PROXY entry "${entry}". Allowed: "false", hop count (1-10), presets (loopback, linklocal, uniquelocal), or valid non-wildcard IPs/CIDRs.`,
      )
    }
  }

  if (entries.length === 1 && SAFE_TRUST_PROXY_PRESETS.has(entries[0].toLowerCase())) {
    return entries[0].toLowerCase()
  }

  return entries
}

const app = express()
const PORT = Number(process.env.PORT) || 5000

app.disable('x-powered-by')
app.set('trust proxy', resolveTrustProxySetting())
app.use(securityHeadersMiddleware)
app.use(cors(corsOptions))
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))
app.use(rejectNoSqlInjectionKeys)

app.get('/api/v1/health', (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production'
  res.status(200).json({
    success: true,
    service: 'FoodCircle Backend API',
    status: 'ok',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    message: 'FoodCircle backend is running.',
    ...(isProduction
      ? {}
      : {
          environment: process.env.NODE_ENV || 'development',
          allowedOrigins,
        }),
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/organizations', organizationRoutes)
app.use('/api/v1/admin', adminRoutes)
app.use('/api/v1/donations', donationRoutes)
app.use('/api/v1/requirements', requirementRoutes)
app.use('/api/v1/matching', matchingRoutes)
app.use('/api/v1/requests', requestRoutes)
app.use('/api/v1/pickups', pickupRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/reviews', reviewRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

async function startServer() {
  try {
    const jwtSecret =
      typeof process.env.JWT_SECRET === 'string'
        ? process.env.JWT_SECRET.trim()
        : ''
    if (!jwtSecret || jwtSecret === 'replace_with_a_strong_secret_key') {
      throw new Error(
        'JWT_SECRET is missing or uses an unsafe placeholder value.',
      )
    }

    await connectDatabase()

    const server = await new Promise((resolve, reject) => {
      const instance = app.listen(PORT, () => {
        console.log(
          `FoodCircle backend listening on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`,
        )
        resolve(instance)
      })
      instance.on('error', reject)
    })

    startDonationExpiryScheduler()
    server.on('close', stopDonationExpiryScheduler)

    return server
  } catch (error) {
    console.error(
      'FoodCircle backend startup aborted:',
      error.message,
    )
    process.exit(1)
  }
}

if (require.main === module) {
  startServer()
}

module.exports = {
  app,
  startServer,
  resolveTrustProxySetting,
}
