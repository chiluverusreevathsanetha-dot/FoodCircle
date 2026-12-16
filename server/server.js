require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const { allowedOrigins, corsOptions } = require('./config/corsOptions')
const { connectDatabase } = require('./config/db')
const {
  errorHandler,
  notFoundHandler,
} = require('./middleware/errorMiddleware')
const authRoutes = require('./routes/authRoutes')
const organizationRoutes = require('./routes/organizationRoutes')
const adminRoutes = require('./routes/adminRoutes')
const donationRoutes = require('./routes/donationRoutes')
const requirementRoutes = require('./routes/requirementRoutes')
const {
  startDonationExpiryScheduler,
  stopDonationExpiryScheduler,
} = require('./services/donationExpiryService')

const app = express()
const PORT = Number(process.env.PORT) || 5000

app.use(cors(corsOptions))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'ShareBite Backend API',
    status: 'ok',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    message: 'ShareBite backend is running.',
    environment: process.env.NODE_ENV || 'development',
    allowedOrigins,
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/organizations', organizationRoutes)
app.use('/api/v1/admin', adminRoutes)
app.use('/api/v1/donations', donationRoutes)
app.use('/api/v1/requirements', requirementRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

async function startServer() {
  try {
    await connectDatabase()

    const server = await new Promise((resolve, reject) => {
      const instance = app.listen(PORT, () => {
        console.log(
          `ShareBite backend listening on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`,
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
      'ShareBite backend startup aborted due to MongoDB connection failure:',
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
