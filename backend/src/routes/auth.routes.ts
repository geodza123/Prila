import { FastifyInstance } from 'fastify'
import { AuthController } from '../controllers/auth.controller'
import { authMiddleware } from '../middleware/auth'

const authController = new AuthController()

export default async function authRoutes(app: FastifyInstance) {
  // POST /auth/register - Register new user
  app.post('/register', authController.register.bind(authController))

  // POST /auth/login - Login user
  app.post('/login', authController.login.bind(authController))

  // GET /auth/me - Get current user (requires auth)
  app.get('/me', {
    preHandler: authMiddleware
  }, authController.getMe.bind(authController))

  // POST /auth/forgot-password - Request password reset
  app.post('/forgot-password', authController.forgotPassword.bind(authController))

  // POST /auth/reset-password - Reset password with token
  app.post('/reset-password', authController.resetPassword.bind(authController))

  // POST /auth/push-token - Save push notification token
  app.post('/push-token', {
    preHandler: authMiddleware
  }, authController.savePushToken.bind(authController))

  // DELETE /auth/push-token - Remove push token (on logout)
  app.delete('/push-token', {
    preHandler: authMiddleware
  }, authController.removePushToken.bind(authController))
}

/* ==========================================================================
   LEGACY SMS VERIFICATION ROUTES - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

// POST /auth/send-code - Send verification code
app.post('/send-code', authController.sendCode.bind(authController))

// POST /auth/verify - Verify code and get token
app.post('/verify', authController.verify.bind(authController))

========================================================================== */
