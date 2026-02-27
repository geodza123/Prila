import { prisma } from '../lib/prisma'
import { addXp } from '../utils/xp'

export class CommunitiesService {

    // Список всех сообществ + isMember для текущего юзера
    async getCommunities(userId?: string) {
        const communities = await prisma.community.findMany({
            where: { isActive: true },
            include: {
                _count: { select: { members: true } },
                members: userId ? {
                    where: { userId },
                    select: { id: true, score: true, joinedAt: true }
                } : false,
            },
            orderBy: { createdAt: 'asc' }
        })

        return communities.map(c => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            coverUrl: c.coverUrl,
            icon: c.icon,
            membersCount: c._count.members,
            minCorrect: c.minCorrect,
            isMember: Array.isArray(c.members) && c.members.length > 0,
            memberInfo: Array.isArray(c.members) && c.members.length > 0 ? c.members[0] : null,
        }))
    }

    // Детали сообщества + вопросы (если не вступил)
    async getCommunityById(id: string, userId?: string) {
        const community = await prisma.community.findUnique({
            where: { id },
            include: {
                _count: { select: { members: true } },
                members: userId ? {
                    where: { userId },
                    select: { id: true, score: true, joinedAt: true }
                } : false,
                questions: {
                    orderBy: { order: 'asc' },
                    select: {
                        id: true,
                        question: true,
                        options: true,
                        // НЕ возвращаем correctIndex — это секрет!
                    }
                }
            }
        })

        if (!community) return null

        const isMember = Array.isArray(community.members) && community.members.length > 0

        return {
            id: community.id,
            name: community.name,
            slug: community.slug,
            description: community.description,
            coverUrl: community.coverUrl,
            icon: community.icon,
            membersCount: community._count.members,
            minCorrect: community.minCorrect,
            isMember,
            memberInfo: isMember ? (community.members as any[])[0] : null,
            // Вопросы доступны только тем, кто ещё НЕ вступил
            questions: isMember ? [] : community.questions,
        }
    }

    // Вступление: проверка ответов + создание членства + XP
    async joinCommunity(communityId: string, userId: string, answers: number[]) {
        const community = await prisma.community.findUnique({
            where: { id: communityId },
            include: {
                questions: { orderBy: { order: 'asc' } },
                members: { where: { userId }, select: { id: true } }
            }
        })

        if (!community) throw new Error('Сообщество не найдено')
        if (community.members.length > 0) throw new Error('Вы уже состоите в этом сообществе')
        if (answers.length !== community.questions.length) throw new Error('Ответьте на все вопросы')

        // Подсчёт правильных ответов
        let correctCount = 0
        const results = community.questions.map((q, i) => {
            const isCorrect = answers[i] === q.correctIndex
            if (isCorrect) correctCount++
            return {
                questionId: q.id,
                selectedIndex: answers[i],
                correctIndex: q.correctIndex,
                isCorrect
            }
        })

        const passed = correctCount >= community.minCorrect

        if (!passed) {
            return {
                passed: false,
                correctCount,
                totalQuestions: community.questions.length,
                minRequired: community.minCorrect,
                results,
            }
        }

        // Вступление + бонус XP
        const xpBonus = 50

        await prisma.communityMember.create({
            data: { userId, communityId, score: correctCount }
        })
        await addXp(prisma, userId, xpBonus)

        return {
            passed: true,
            correctCount,
            totalQuestions: community.questions.length,
            minRequired: community.minCorrect,
            xpEarned: xpBonus,
            results,
        }
    }

    // --- ADMIN METHODS ---

    async adminGetCommunities() {
        return prisma.community.findMany({
            include: {
                _count: { select: { members: true, questions: true } }
            },
            orderBy: { createdAt: 'asc' }
        })
    }

    async adminCreateCommunity(data: {
        name: string
        slug: string
        description?: string
        coverUrl?: string
        icon?: string
        minCorrect?: number
        questions?: { question: string; options: string[]; correctIndex: number }[]
    }) {
        return prisma.community.create({
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description,
                coverUrl: data.coverUrl,
                icon: data.icon,
                minCorrect: data.minCorrect || 2,
                questions: data.questions ? {
                    create: data.questions.map((q, i) => ({
                        question: q.question,
                        options: q.options,
                        correctIndex: q.correctIndex,
                        order: i,
                    }))
                } : undefined,
            },
            include: { questions: true }
        })
    }

    async adminUpdateCommunity(id: string, data: {
        name?: string
        description?: string
        coverUrl?: string
        icon?: string
        minCorrect?: number
        isActive?: boolean
    }) {
        return prisma.community.update({
            where: { id },
            data
        })
    }

    async adminDeleteCommunity(id: string) {
        return prisma.community.delete({ where: { id } })
    }

    async adminAddQuestion(communityId: string, data: {
        question: string
        options: string[]
        correctIndex: number
    }) {
        const maxOrder = await prisma.communityQuestion.findFirst({
            where: { communityId },
            orderBy: { order: 'desc' },
            select: { order: true }
        })

        return prisma.communityQuestion.create({
            data: {
                communityId,
                question: data.question,
                options: data.options,
                correctIndex: data.correctIndex,
                order: (maxOrder?.order ?? -1) + 1,
            }
        })
    }

    async adminDeleteQuestion(questionId: string) {
        return prisma.communityQuestion.delete({ where: { id: questionId } })
    }
}
