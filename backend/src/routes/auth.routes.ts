import { FastifyInstance } from 'fastify'
import { AuthController } from '../controllers/auth.controller'
import { authMiddleware } from '../middleware/auth'

const authController = new AuthController()

export default async function authRoutes(app: FastifyInstance) {
  // POST /auth/send-code - Send verification code
  app.post('/send-code', authController.sendCode.bind(authController))

  // POST /auth/verify - Verify code and get token
  app.post('/verify', authController.verify.bind(authController))

  // GET /auth/me - Get current user (requires auth)
  app.get('/me', {
    preHandler: authMiddleware
  }, authController.getMe.bind(authController))
}
