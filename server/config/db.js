const mongoose = require('mongoose')

const REQUIRED_PRODUCTION_DB_NAME = 'foodcircle_production'

let listenersRegistered = false

/**
 * Resolves and validates the target MongoDB database name.
 * In production, MONGODB_DB_NAME must strictly equal "foodcircle_production".
 * Outside production, an explicit MONGODB_DB_NAME is honored when set, while
 * omitting it preserves existing URI-based development database behavior.
 */
function resolveDatabaseName(rawDbName, nodeEnv) {
  const effectiveEnv =
    nodeEnv === undefined ? process.env.NODE_ENV : nodeEnv
  const effectiveDbName =
    rawDbName === undefined ? process.env.MONGODB_DB_NAME : rawDbName
  const trimmedDbName =
    typeof effectiveDbName === 'string' ? effectiveDbName.trim() : ''

  if (effectiveEnv === 'production') {
    if (!trimmedDbName) {
      throw new Error(
        `Missing MONGODB_DB_NAME in production. Set MONGODB_DB_NAME=${REQUIRED_PRODUCTION_DB_NAME}.`,
      )
    }

    if (trimmedDbName !== REQUIRED_PRODUCTION_DB_NAME) {
      throw new Error(
        `Invalid MONGODB_DB_NAME "${trimmedDbName}" in production. Production must use "${REQUIRED_PRODUCTION_DB_NAME}".`,
      )
    }

    return REQUIRED_PRODUCTION_DB_NAME
  }

  return trimmedDbName || undefined
}

/**
 * Connects Mongoose to MongoDB Atlas using MONGODB_URI (or fallback MONGO_URI) from .env
 * and passes any resolved database name through Mongoose's dbName option.
 */
async function connectDatabase(options = {}) {
  const client = options.mongooseClient || mongoose
  const mongoUri =
    typeof options.mongoUri === 'string'
      ? options.mongoUri.trim()
      : (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim()

  if (!mongoUri) {
    throw new Error(
      'Missing MongoDB connection string. Set MONGODB_URI (or MONGO_URI) in server/.env.',
    )
  }

  const effectiveEnv =
    options.nodeEnv === undefined ? process.env.NODE_ENV : options.nodeEnv
  const targetDbName = resolveDatabaseName(options.dbName, effectiveEnv)

  if (client === mongoose && !listenersRegistered && client.connection?.on) {
    listenersRegistered = true
    client.connection.on('error', (err) => {
      console.error('MongoDB runtime connection error:', err.message)
    })
    client.connection.on('disconnected', () => {
      console.warn('MongoDB connection disconnected.')
    })
  }

  const connectOptions = {
    serverSelectionTimeoutMS: 10000,
  }

  if (targetDbName) {
    connectOptions.dbName = targetDbName
  }

  try {
    const conn = await client.connect(mongoUri, connectOptions)
    const connectedDbName = conn?.connection?.name

    if (
      effectiveEnv === 'production' &&
      connectedDbName !== REQUIRED_PRODUCTION_DB_NAME
    ) {
      if (typeof client.disconnect === 'function') {
        await client.disconnect().catch(() => {})
      }
      throw new Error(
        `Connected to unexpected MongoDB database "${connectedDbName || 'unknown'}" in production. Expected "${REQUIRED_PRODUCTION_DB_NAME}".`,
      )
    }

    console.log(
      `MongoDB Atlas connected successfully (host: ${conn.connection.host}, database: ${connectedDbName})`,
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
  REQUIRED_PRODUCTION_DB_NAME,
  resolveDatabaseName,
  connectDatabase,
}
