require('dotenv').config()

const express = require('express')
const cors = require('cors')
const { allowedOrigins, corsOptions } = require('./config/corsOptions')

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
    message: 'ShareBite backend is running.',
    environment: process.env.NODE_ENV || 'development',
    allowedOrigins,
    timestamp: new Date().toISOString(),
  })
})

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

app.use((err, req, res, _next) => {
  const statusCode = err.message?.startsWith('Origin not allowed by CORS')
    ? 403
    : 500
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error.',
  })
})

app.listen(PORT, () => {
  console.log(
    `ShareBite backend listening on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`,
  )
})
