import { FastifyRequest, FastifyReply } from 'fastify'
import { verifyToken } from '../lib/jwt'
import { prisma } from '../lib/prisma'

/**
 * Middleware для admin-роутов: проверяет аутентификацию + роль admin
 */
export async function adminAuthMiddleware(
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

        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { id: true, email: true, role: true, isBanned: true }
        })

        if (!user) {
            return reply.code(401).send({
                error: 'Unauthorized',
                message: 'User not found'
            })
        }

        if (user.role !== 'admin') {
            return reply.code(403).send({
                error: 'Forbidden',
                message: 'Admin access required'
            })
        }

        ; (request as any).userId = user.id
            ; (request as any).email = user.email
    } catch {
        return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid or expired token'
        })
    }
}
