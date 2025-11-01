import { FastifyRequest, FastifyReply } from 'fastify'
import { verifyToken } from '../lib/jwt'

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const authHeader = request.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header'
      })
    }

    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)

    // Attach user info to request
    ;(request as any).userId = payload.userId
    ;(request as any).phone = payload.phone
  } catch (error) {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired token'
    })
  }
}
