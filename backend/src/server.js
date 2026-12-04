import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './config/env.js'
import { apiLimiter } from './middleware/rateLimit.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import healthRoutes from './routes/health.js'
import scanRoutes from './routes/scans.js'
import chatRoutes from './routes/chat.js'

const app = express()
app.set('trust proxy', 1)
// Security headers
app.use(helmet())

// Only our own frontend may call this API
app.use(cors({ origin: env.frontendUrl }))

// Read JSON bodies (small limit, images go through the upload route)
app.use(express.json({ limit: '1mb' }))

// Rate limit every API route
app.use('/api', apiLimiter)

// Routes
app.use('/api', healthRoutes)
app.use('/api', scanRoutes)
app.use('/api', chatRoutes)

// Errors (these must come last)
app.use(notFound)
app.use(errorHandler)

app.listen(env.port, () => {
  console.log(`RecycleX API running on http://localhost:${env.port}`)
})