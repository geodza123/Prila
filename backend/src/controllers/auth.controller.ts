import { FastifyRequest, FastifyReply } from 'fastify'
import { AuthService } from '../services/auth.service'
import { AuthPhoneRequest, AuthVerifyRequest } from '../types'

const authService = new AuthService()

export class AuthController {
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

  // GET /auth/me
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
