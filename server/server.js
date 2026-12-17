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

const app = express()
const PORT = Number(process.env.PORT) || 5000

app.disable('x-powered-by')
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
}
