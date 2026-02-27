import { prisma } from '../lib/prisma'
import { addXp, deductXp } from '../utils/xp'

const MIN_BET = 10
const MAX_BET = 100
const AUTHOR_CUT = 0.10 // 10% от банка автору за организацию

export class PredictionsService {

    /** Создать новое пари */
    async create(userId: string, data: {
        title: string
        imageUrl?: string
        options: string[]
        deadline: string // ISO date
    }) {
        if (!data.title || !data.options || data.options.length < 2 || data.options.length > 4) {
            throw new Error('Нужны заголовок и 2-4 варианта')
        }

        const deadlineDate = new Date(data.deadline)
        if (deadlineDate <= new Date()) {
            throw new Error('Дедлайн должен быть в будущем')
        }

        // Создание пари стоит 20 XP
        const xpResult = await deductXp(prisma, userId, 20)
        if (!xpResult.success) {
            throw new Error('Недостаточно XP для создания пари (нужно 20)')
        }

        const prediction = await prisma.prediction.create({
            data: {
                title: data.title,
                imageUrl: data.imageUrl || null,
                deadline: deadlineDate,
                userId,
                options: {
                    create: data.options.map((text, i) => ({
                        text,
                        order: i,
                    }))
                }
            },
            include: {
                options: { orderBy: { order: 'asc' } },
                user: { select: { id: true, username: true, avatar: true } },
                _count: { select: { bets: true } }
            }
        })

        return prediction
    }

    /** Получить ленту пари */
    async getAll(filters: { status?: string; userId?: string; currentUserId?: string } = {}) {
        const { status, userId, currentUserId } = filters

        const predictions = await prisma.prediction.findMany({
            where: {
                ...(status && { status }),
                ...(userId && { userId }),
            },
            include: {
                options: { orderBy: { order: 'asc' } },
                user: { select: { id: true, username: true, avatar: true } },
                _count: { select: { bets: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 50
        })

        // Подтягиваем ставки текущего пользователя одним запросом
        if (currentUserId && predictions.length > 0) {
            const predictionIds = predictions.map(p => p.id)
            const userBets = await prisma.bet.findMany({
                where: {
                    userId: currentUserId,
                    predictionId: { in: predictionIds }
                },
                select: { predictionId: true, optionId: true, amount: true }
            })
            const betsByPrediction = new Map(userBets.map(b => [b.predictionId, b]))

            return predictions.map(p => ({
                ...p,
                userBet: betsByPrediction.get(p.id) || null
            }))
        }

        return predictions.map(p => ({ ...p, userBet: null }))
    }

    /** Получить одно пари по ID */
    async getById(predictionId: string, currentUserId?: string) {
        const prediction = await prisma.prediction.findUnique({
            where: { id: predictionId },
            include: {
                options: { orderBy: { order: 'asc' } },
                user: { select: { id: true, username: true, avatar: true } },
                bets: currentUserId ? {
                    where: { userId: currentUserId },
                    select: { optionId: true, amount: true, payout: true }
                } : false,
                _count: { select: { bets: true } }
            }
        })

        if (!prediction) throw new Error('Пари не найдено')
        return prediction
    }

    /** Поставить XP на исход */
    async placeBet(userId: string, predictionId: string, optionId: string, amount: number) {
        if (amount < MIN_BET || amount > MAX_BET) {
            throw new Error(`Ставка: ${MIN_BET}-${MAX_BET} XP`)
        }

        const prediction = await prisma.prediction.findUnique({
            where: { id: predictionId },
            include: { options: true }
        })

        if (!prediction) throw new Error('Пари не найдено')
        if (prediction.status !== 'active') throw new Error('Пари уже завершено')
        if (prediction.deadline <= new Date()) throw new Error('Дедлайн прошёл')
        if (prediction.userId === userId) throw new Error('Нельзя ставить на своё пари')

        const option = prediction.options.find(o => o.id === optionId)
        if (!option) throw new Error('Неверный вариант')

        // Проверяем, что ещё не ставил
        const existing = await prisma.bet.findUnique({
            where: { userId_predictionId: { userId, predictionId } }
        })
        if (existing) throw new Error('Вы уже поставили на это пари')

        // Списываем XP
        const xpResult = await deductXp(prisma, userId, amount)
        if (!xpResult.success) {
            throw new Error(`Недостаточно XP (есть ${xpResult.xp}, нужно ${amount})`)
        }

        // Создаём ставку и обновляем пул
        const [bet] = await prisma.$transaction([
            prisma.bet.create({
                data: { userId, predictionId, optionId, amount }
            }),
            prisma.predictionOption.update({
                where: { id: optionId },
                data: { totalBets: { increment: amount } }
            }),
            prisma.prediction.update({
                where: { id: predictionId },
                data: { totalPool: { increment: amount } }
            })
        ])

        return bet
    }

    /** Резолвить пари (только автор) */
    async resolve(userId: string, predictionId: string, winnerOptionId: string) {
        const prediction = await prisma.prediction.findUnique({
            where: { id: predictionId },
            include: { options: true, bets: true }
        })

        if (!prediction) throw new Error('Пари не найдено')
        if (prediction.userId !== userId) throw new Error('Только автор может резолвить')
        if (prediction.status !== 'active') throw new Error('Пари уже завершено')

        const winnerOption = prediction.options.find(o => o.id === winnerOptionId)
        if (!winnerOption) throw new Error('Неверный вариант')

        // Определяем победителей
        const winningBets = prediction.bets.filter(b => b.optionId === winnerOptionId)
        const totalWinnerStakes = winningBets.reduce((sum, b) => sum + b.amount, 0)

        // Автор получает 10% от банка
        const authorCut = Math.floor(prediction.totalPool * AUTHOR_CUT)
        const winnerPool = prediction.totalPool - authorCut

        // Начисляем автору
        if (authorCut > 0) {
            await addXp(prisma, userId, authorCut)
        }

        // Распределяем выигрыш пропорционально ставкам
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

        // Обновляем статус пари
        await prisma.prediction.update({
            where: { id: predictionId },
            data: {
                status: 'resolved',
                winnerOptionId,
                resolvedAt: new Date()
            }
        })

        return {
            winnersCount: winningBets.length,
            totalPool: prediction.totalPool,
            authorCut,
            winnerPool,
        }
    }
}
