import { FastifyInstance } from 'fastify'
import { AdminController } from '../controllers/admin.controller'
import { adminAuthMiddleware } from '../middleware/adminAuth'
import { CommunitiesService } from '../services/communities.service'

const adminController = new AdminController()
const communitiesService = new CommunitiesService()

export default async function adminRoutes(app: FastifyInstance) {
    // Все роуты защищены adminAuth middleware
    app.addHook('onRequest', adminAuthMiddleware)

    // Статистика
    app.get('/stats', adminController.getStats.bind(adminController))

    // Пользователи
    app.get('/users', adminController.getUsers.bind(adminController))
    app.post('/users/:id/ban', adminController.banUser.bind(adminController))
    app.post('/users/:id/unban', adminController.unbanUser.bind(adminController))
    app.post('/users/:id/generate-password', adminController.generatePassword.bind(adminController))
    app.get('/users/:id/polls', adminController.getUserPolls.bind(adminController))

    // Модерация постов
    app.patch('/polls/:id/moderate', adminController.moderatePoll.bind(adminController))

    // Жалобы
    app.get('/reports', adminController.getReports.bind(adminController))
    app.patch('/reports/:id', adminController.resolveReport.bind(adminController))

    // --- Сообщества ---
    app.get('/communities', async (_req, reply) => {
        try {
            const communities = await communitiesService.adminGetCommunities()
            return reply.send(communities)
        } catch (e: any) { return reply.code(500).send({ error: e.message }) }
    })

    app.post('/communities', async (req, reply) => {
        try {
            const community = await communitiesService.adminCreateCommunity(req.body as any)
            return reply.code(201).send(community)
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.put('/communities/:id', async (req: any, reply) => {
        try {
            const community = await communitiesService.adminUpdateCommunity(req.params.id, req.body as any)
            return reply.send(community)
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.delete('/communities/:id', async (req: any, reply) => {
        try {
            await communitiesService.adminDeleteCommunity(req.params.id)
            return reply.send({ success: true })
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.post('/communities/:id/questions', async (req: any, reply) => {
        try {
            const question = await communitiesService.adminAddQuestion(req.params.id, req.body as any)
            return reply.code(201).send(question)
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.delete('/communities/questions/:id', async (req: any, reply) => {
        try {
            await communitiesService.adminDeleteQuestion(req.params.id)
            return reply.send({ success: true })
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    // --- Quiz-факты «А вы знали?» ---
    app.post('/facts', async (req: any, reply) => {
        try {
            const { title, imageUrl, options, correctIndex, explanation, category: reqCategory } = req.body
            if (!title || !options || correctIndex === undefined) {
                return reply.code(400).send({ error: 'title, options, correctIndex обязательны' })
            }

            const { prisma } = await import('../lib/prisma')
            const admin = await prisma.user.findFirst({ where: { role: 'admin' } })
            if (!admin) return reply.code(500).send({ error: 'Админ-пользователь не найден' })

            // category: 'didyouknow' или 'riddle'
            const factCategory = reqCategory === 'riddle' ? 'riddle' : 'didyouknow'

            const poll = await prisma.poll.create({
                data: {
                    title,
                    category: factCategory,
                    imageUrl: imageUrl || null,
                    isOfficial: true,
                    type: 'quiz',
                    explanation: explanation || null,
                    userId: admin.id,
                    options: {
                        create: options.map((text: string, i: number) => ({
                            text,
                            order: i,
                        }))
                    }
                },
                include: { options: true }
            })

            // Назначаем correctOptionId
            const correctOption = poll.options[correctIndex]
            if (correctOption) {
                await prisma.poll.update({
                    where: { id: poll.id },
                    data: { correctOptionId: correctOption.id }
                })
            }

            return reply.code(201).send(poll)
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.get('/facts', async (_req, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const facts = await prisma.poll.findMany({
                where: { category: { in: ['didyouknow', 'riddle'] }, isOfficial: true, type: 'quiz' },
                include: { options: { orderBy: { order: 'asc' } }, _count: { select: { votes: true } } },
                orderBy: { createdAt: 'desc' }
            })
            return reply.send(facts)
        } catch (e: any) { return reply.code(500).send({ error: e.message }) }
    })

    app.delete('/facts/:id', async (req: any, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const factId = req.params.id

            const fact = await prisma.poll.findUnique({
                where: { id: factId }
            })

            if (!fact) {
                return reply.code(404).send({ error: 'Fact not found' })
            }

            await prisma.poll.delete({
                where: { id: factId }
            })

            return reply.send({ success: true })
        } catch (e: any) {
            return reply.code(500).send({ error: e.message })
        }
    })

    // --- Пари (predictions) ---
    app.get('/predictions', async (_req, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const predictions = await prisma.prediction.findMany({
                include: {
                    options: { orderBy: { order: 'asc' } },
                    user: { select: { id: true, username: true } },
                    _count: { select: { bets: true } }
                },
                orderBy: { createdAt: 'desc' }
            })
            return reply.send(predictions)
        } catch (e: any) { return reply.code(500).send({ error: e.message }) }
    })

    app.post('/predictions', async (req: any, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const { title, options, deadline } = req.body as {
                title: string; options: string[]; deadline: string
            }
            if (!title || !options || options.length < 2 || options.length > 4) {
                return reply.code(400).send({ error: 'Нужны заголовок и 2-4 варианта' })
            }

            const admin = await prisma.user.findFirst({ where: { role: 'admin' } })
            if (!admin) return reply.code(500).send({ error: 'Админ-пользователь не найден' })

            const prediction = await prisma.prediction.create({
                data: {
                    title,
                    deadline: new Date(deadline),
                    userId: admin.id,
                    options: {
                        create: options.map((text: string, i: number) => ({
                            text, order: i,
                        }))
                    }
                },
                include: {
                    options: { orderBy: { order: 'asc' } },
                    user: { select: { id: true, username: true } },
                }
            })
            return reply.code(201).send(prediction)
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.post('/predictions/:id/resolve', async (req: any, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const { addXp } = await import('../utils/xp')
            const { winnerOptionId } = req.body as { winnerOptionId: string }
            const predictionId = req.params.id

            const prediction = await prisma.prediction.findUnique({
                where: { id: predictionId },
                include: { options: true, bets: true }
            })
            if (!prediction) return reply.code(404).send({ error: 'Пари не найдено' })
            if (prediction.status !== 'active') return reply.code(400).send({ error: 'Пари уже завершено' })

            const winnerOption = prediction.options.find(o => o.id === winnerOptionId)
            if (!winnerOption) return reply.code(400).send({ error: 'Неверный вариант' })

            const winningBets = prediction.bets.filter(b => b.optionId === winnerOptionId)
            const totalWinnerStakes = winningBets.reduce((sum, b) => sum + b.amount, 0)

            const AUTHOR_CUT = 0.10
            const authorCut = Math.floor(prediction.totalPool * AUTHOR_CUT)
            const winnerPool = prediction.totalPool - authorCut

            // Автору за организацию
            if (authorCut > 0) {
                await addXp(prisma, prediction.userId, authorCut)
            }

            // Победителям пропорционально
            for (const bet of winningBets) {
                const share = totalWinnerStakes > 0
                    ? Math.floor((bet.amount / totalWinnerStakes) * winnerPool)
                    : 0
                if (share > 0) {
                    await addXp(prisma, bet.userId, share)
                    await prisma.bet.update({
                        where: { id: bet.id },
                        data: { payout: share }
                    })
                }
            }

            await prisma.prediction.update({
                where: { id: predictionId },
                data: { status: 'resolved', winnerOptionId, resolvedAt: new Date() }
            })

            return reply.send({
                winnersCount: winningBets.length,
                totalPool: prediction.totalPool,
                authorCut,
                winnerPool,
            })
        } catch (e: any) { return reply.code(400).send({ error: e.message }) }
    })

    app.get('/predictions/:id/bets', async (req: any, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const bets = await prisma.bet.findMany({
                where: { predictionId: req.params.id },
                include: {
                    user: { select: { id: true, username: true } },
                    option: { select: { text: true } },
                },
                orderBy: { createdAt: 'desc' }
            })
            return reply.send(bets)
        } catch (e: any) { return reply.code(500).send({ error: e.message }) }
    })

    app.delete('/predictions/:id', async (req: any, reply) => {
        try {
            const { prisma } = await import('../lib/prisma')
            const predictionId = req.params.id

            // Delete related bets first
            await prisma.bet.deleteMany({ where: { predictionId } })
            // Delete options
            await prisma.predictionOption.deleteMany({ where: { predictionId } })
            // Delete prediction
            await prisma.prediction.delete({ where: { id: predictionId } })

            return reply.send({ success: true })
        } catch (e: any) { return reply.code(500).send({ error: e.message }) }
    })
}
