import { FastifyInstance } from 'fastify'
import { authMiddleware } from '../middleware/auth'
import { PredictionsService } from '../services/predictions.service'

const service = new PredictionsService()

export default async function predictionsRoutes(app: FastifyInstance) {
    app.addHook('onRequest', authMiddleware)

    // Получить ленту пари
    app.get('/', async (req: any, reply) => {
        try {
            const { status } = req.query as { status?: string }
            const predictions = await service.getAll({ status, currentUserId: req.userId })
            return reply.send(predictions)
        } catch (e: any) {
            return reply.code(500).send({ error: e.message })
        }
    })

    // Получить своё пари
    app.get('/my', async (req: any, reply) => {
        try {
            const predictions = await service.getAll({ userId: req.userId, currentUserId: req.userId })
            return reply.send(predictions)
        } catch (e: any) {
            return reply.code(500).send({ error: e.message })
        }
    })

    // Получить пари по ID
    app.get('/:id', async (req: any, reply) => {
        try {
            const prediction = await service.getById(req.params.id, req.userId)
            return reply.send(prediction)
        } catch (e: any) {
            return reply.code(404).send({ error: e.message })
        }
    })

    // Создать пари
    app.post('/', async (req: any, reply) => {
        try {
            const prediction = await service.create(req.userId, req.body)
            return reply.code(201).send(prediction)
        } catch (e: any) {
            return reply.code(400).send({ error: e.message })
        }
    })

    // Поставить на пари
    app.post('/:id/bet', async (req: any, reply) => {
        try {
            const { optionId, amount } = req.body as { optionId: string; amount: number }
            const bet = await service.placeBet(req.userId, req.params.id, optionId, amount)
            return reply.code(201).send(bet)
        } catch (e: any) {
            return reply.code(400).send({ error: e.message })
        }
    })

    // Резолвить пари (только автор)
    app.post('/:id/resolve', async (req: any, reply) => {
        try {
            const { winnerOptionId } = req.body as { winnerOptionId: string }
            const result = await service.resolve(req.userId, req.params.id, winnerOptionId)
            return reply.send(result)
        } catch (e: any) {
            return reply.code(400).send({ error: e.message })
        }
    })
}
