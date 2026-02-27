import { FastifyReply, FastifyRequest } from 'fastify'
import { verifyToken } from '../lib/jwt'
import { prisma } from '../lib/prisma'

/**
 * Required auth middleware - returns 401 if not authenticated
 */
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

    // Check if user exists and is not banned
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { isBanned: true }
    })

    if (!user) {
      return reply.code(401).send({
        error: 'Unauthorized',
        message: 'Пользователь не найден'
      })
    }

    if (user.isBanned) {
      return reply.code(403).send({
        error: 'Forbidden',
        message: 'Ваш аккаунт был заблокирован за нарушение правил сообщества'
      })
    }

    // Attach user info to request
    ; (request as any).userId = payload.userId
      ; (request as any).email = payload.email
  } catch {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired token'
    })
  }
}

/**
 * Optional auth middleware - attaches userId if token present, but doesn't require it
 */
export async function optionalAuthMiddleware(
  request: FastifyRequest,
  _reply: FastifyReply
) {
  try {
    const authHeader = request.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token - that's fine, just continue
      return
    }

    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)

    // Optionally check if user is banned (if banned, don't attach userId, treat as guest)
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { isBanned: true }
    })

    if (user && !user.isBanned) {
      // Attach user info to request
      ; (request as any).userId = payload.userId
        ; (request as any).email = payload.email
    }
  } catch {
    // Invalid token - ignore and continue without user info
    // This allows the request to proceed without authentication
  }
}

// Aliases for cleaner imports
export const authenticate = authMiddleware
export const optionalAuthenticate = optionalAuthMiddleware
