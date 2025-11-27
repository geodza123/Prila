import { FastifyRequest, FastifyReply } from 'fastify'
import { AuthService } from '../services/auth.service'
import { RegisterRequest, LoginRequest } from '../types'

const authService = new AuthService()

export class AuthController {
  /**
   * POST /auth/register - Register new user
   */
  async register(
    request: FastifyRequest<{ Body: RegisterRequest }>,
    reply: FastifyReply
  ) {
    try {
      const { email, password } = request.body

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!email || !emailRegex.test(email)) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Invalid email format'
        })
      }

      // Validate password (minimum 6 characters)
      if (!password || password.length < 6) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Password must be at least 6 characters'
        })
      }

      const result = await authService.register(email, password)

      return reply.code(201).send({
        success: true,
        message: 'Registration successful',
        token: result.token,
        user: result.user
      })
    } catch (error: any) {
      console.error('Register error:', error)

      if (error.message === 'User with this email already exists') {
        return reply.code(409).send({
          error: 'Conflict',
          message: error.message
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to register user'
      })
    }
  }

  /**
   * POST /auth/login - Login user
   */
  async login(
    request: FastifyRequest<{ Body: LoginRequest }>,
    reply: FastifyReply
  ) {
    try {
      const { email, password } = request.body

      if (!email || !password) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Email and password are required'
        })
      }

      const result = await authService.login(email, password)

      return reply.send({
        success: true,
        token: result.token,
        user: result.user
      })
    } catch (error: any) {
      console.error('Login error:', error)

      if (error.message === 'Invalid email or password') {
        return reply.code(401).send({
          error: 'Unauthorized',
          message: error.message
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to login'
      })
    }
  }

  /**
   * GET /auth/me - Get current user
   */
  async getMe(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId

      const user = await authService.getUserById(userId)

      if (!user) {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'User not found'
        })
      }

      return reply.send(user)
    } catch (error) {
      console.error('Get me error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get user info'
      })
    }
  }
}

/* ==========================================================================
   LEGACY SMS VERIFICATION ENDPOINTS - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

import { AuthPhoneRequest, AuthVerifyRequest } from '../types'

// POST /auth/send-code
async sendCode(
  request: FastifyRequest<{ Body: AuthPhoneRequest }>,
  reply: FastifyReply
) {
  try {
    const { phone } = request.body
    console.log(`📞 /auth/send-code received phone: "${phone}"`)

    if (!phone || !/^\+?\d{10,15}$/.test(phone)) {
      return reply.code(400).send({
        error: 'Bad Request',
        message: 'Invalid phone number format'
      })
    }

    await authService.sendVerificationCode(phone)

    return reply.send({
      success: true,
      message: 'Verification code sent'
    })
  } catch (error) {
    console.error('Send code error:', error)
    return reply.code(500).send({
      error: 'Internal Server Error',
      message: 'Failed to send verification code'
    })
  }
}

// POST /auth/verify
async verify(
  request: FastifyRequest<{ Body: AuthVerifyRequest }>,
  reply: FastifyReply
) {
  try {
    const { phone, code } = request.body
    console.log(`📞 /auth/verify received phone: "${phone}", code: "${code}"`)

    if (!phone || !code) {
      return reply.code(400).send({
        error: 'Bad Request',
        message: 'Phone and code are required'
      })
    }

    const result = await authService.verifyCode(phone, code)

    return reply.send({
      success: true,
      token: result.token,
      user: result.user
    })
  } catch (error: any) {
    console.error('Verify error:', error)
    return reply.code(400).send({
      error: 'Bad Request',
      message: error.message || 'Verification failed'
    })
  }
}

========================================================================== */
