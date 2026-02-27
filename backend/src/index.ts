import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import 'dotenv/config'
import Fastify from 'fastify'
import path from 'path'
import { Server } from 'socket.io'
import { prisma } from './lib/prisma'
import { setupSocketHandlers } from './socket/chat.handler'

// Import routes
import adminRoutes from './routes/admin.routes'
import authRoutes from './routes/auth.routes'
import commentsRoutes from './routes/comments.routes'
import communitiesRoutes from './routes/communities.routes'
import favoritesRoutes from './routes/favorites.routes'
import followsRoutes from './routes/follows.routes'
import messagesRoutes from './routes/messages.routes'
import pollsRoutes from './routes/polls.routes'
import predictionsRoutes from './routes/predictions.routes'
import profileRoutes from './routes/profile.routes'
import uploadRoutes from './routes/upload.routes'
import usersRoutes from './routes/users.routes'
import votesRoutes from './routes/votes.routes'

const PORT = parseInt(process.env.PORT || '3000')
const HOST = process.env.HOST || '0.0.0.0'

// Create Fastify instance
const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: process.env.NODE_ENV === 'development'
      ? { target: 'pino-pretty' }
      : undefined
  }
})

// Register CORS
app.register(cors, {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
})

// Register multipart for file uploads
app.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  }
})

// Health check endpoint
app.get('/health', async (_request, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected'
    })
  } catch (error) {
    return reply.code(503).send({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected'
    })
  }
})

// Register API routes
app.register(authRoutes, { prefix: '/api/auth' })
app.register(pollsRoutes, { prefix: '/api/polls' })
app.register(votesRoutes, { prefix: '/api/votes' })
app.register(favoritesRoutes, { prefix: '/api/favorites' })
app.register(profileRoutes, { prefix: '/api/profile' })
app.register(uploadRoutes, { prefix: '/api/upload' })
app.register(followsRoutes, { prefix: '/api/follows' })
app.register(usersRoutes, { prefix: '/api/users' })
app.register(adminRoutes, { prefix: '/api/admin' })
app.register(communitiesRoutes, { prefix: '/api/communities' })
app.register(commentsRoutes, { prefix: '/api/comments' })
app.register(messagesRoutes, { prefix: '/api/messages' })
app.register(predictionsRoutes, { prefix: '/api/predictions' })

// Serve admin panel static files
app.register(fastifyStatic, {
  root: path.join(__dirname, '..', 'admin-panel'),
  prefix: '/admin-panel/',
  decorateReply: false,
})

// Global error handler
app.setErrorHandler((error, _request, reply) => {
  app.log.error(error)

  reply.status(error.statusCode || 500).send({
    error: error.name || 'Internal Server Error',
    message: error.message || 'Something went wrong',
    statusCode: error.statusCode || 500
  })
})

// Graceful shutdown
const gracefulShutdown = async () => {
  app.log.info('Shutting down gracefully...')

  try {
    await app.close()
    await prisma.$disconnect()
    app.log.info('Server closed successfully')
    process.exit(0)
  } catch (err) {
    app.log.error({ err }, 'Error during shutdown')
    process.exit(1)
  }
}

process.on('SIGTERM', gracefulShutdown)
process.on('SIGINT', gracefulShutdown)

// Start server
const start = async () => {
  try {
    // Connect to database
    await prisma.$connect()
    app.log.info('Database connected')

    // Start listening
    await app.listen({ port: PORT, host: HOST })

    // Attach Socket.IO to the HTTP server
    const io = new Server(app.server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    })
    setupSocketHandlers(io)
    app.log.info('Socket.IO attached to server')

    app.log.info(`Server running on http://${HOST}:${PORT}`)
    app.log.info(`Environment: ${process.env.NODE_ENV || 'development'}`)
  } catch (err) {
    app.log.error({ err }, 'Failed to start server')
    process.exit(1)
  }
}

start()
