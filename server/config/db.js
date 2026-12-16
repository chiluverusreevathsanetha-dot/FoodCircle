const mongoose = require('mongoose')

let listenersRegistered = false

/**
 * Connects Mongoose to MongoDB Atlas using MONGODB_URI (or fallback MONGO_URI) from .env.
 */
async function connectDatabase() {
  const mongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim()

  if (!mongoUri) {
    throw new Error(
      'Missing MongoDB connection string. Set MONGODB_URI (or MONGO_URI) in server/.env.',
    )
  }

  if (!listenersRegistered) {
    listenersRegistered = true
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB runtime connection error:', err.message)
    })
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB connection disconnected.')
    })
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log(
      `MongoDB Atlas connected successfully (host: ${conn.connection.host}, database: ${conn.connection.name})`,
    )
    return conn
  } catch (error) {
    console.error('MongoDB Atlas connection failed:', {
      name: error.name,
      code: error.code || null,
      message: error.message,
    })
    throw error
  }
}

module.exports = {
  connectDatabase,
}
