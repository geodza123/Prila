import { FastifyInstance } from 'fastify'
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth'
import { CommunitiesService } from '../services/communities.service'

const service = new CommunitiesService()

export default async function communitiesRoutes(app: FastifyInstance) {

    // Список сообществ (опциональная авторизация — для isMember)
    app.get('/', { preHandler: optionalAuthMiddleware }, async (request, reply) => {
        try {
            const userId = (request as any).userId
            const communities = await service.getCommunities(userId)
            return reply.send(communities)
        } catch (error: any) {
            return reply.code(500).send({ error: error.message })
        }
    })

    // Детали сообщества + вопросы для ребуса
    app.get('/:id', { preHandler: optionalAuthMiddleware }, async (request, reply) => {
        try {
            const userId = (request as any).userId
            const { id } = request.params as { id: string }
            const community = await service.getCommunityById(id, userId)
            if (!community) return reply.code(404).send({ error: 'Сообщество не найдено' })
            return reply.send(community)
        } catch (error: any) {
            return reply.code(500).send({ error: error.message })
        }
    })

    // Вступление в сообщество (обязательная авторизация)
    app.post('/:id/join', { preHandler: authMiddleware }, async (request, reply) => {
        try {
            const userId = (request as any).userId
            const { id } = request.params as { id: string }
            const { answers } = request.body as { answers: number[] }
            const result = await service.joinCommunity(id, userId, answers)
            return reply.send(result)
        } catch (error: any) {
            const code = error.message.includes('уже состоите') ? 409 : 400
            return reply.code(code).send({ error: error.message })
        }
    })
}
