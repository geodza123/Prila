import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { prisma } from '../lib/prisma'

export class AdminService {

    /** Статистика для дашборда */
    async getStats() {
        const [totalUsers, totalPolls, totalVotes, totalReports, activeUsers24h] = await Promise.all([
            prisma.user.count(),
            prisma.poll.count(),
            prisma.vote.count(),
            prisma.report.count({ where: { status: 'pending' } }),
            prisma.user.count({
                where: {
                    updatedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
                }
            }),
        ])

        return { totalUsers, totalPolls, totalVotes, totalReports, activeUsers24h }
    }

    /** Список пользователей с поиском */
    async getUsers(search?: string) {
        const where = search
            ? {
                OR: [
                    { username: { contains: search, mode: 'insensitive' as const } },
                    { email: { contains: search, mode: 'insensitive' as const } },
                ],
            }
            : {}

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                username: true,
                avatar: true,
                role: true,
                isBanned: true,
                xp: true,
                level: true,
                createdAt: true,
                _count: {
                    select: {
                        polls: true,
                        reports: true,
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
        })

        return users.map(u => ({
            id: u.id,
            email: u.email,
            username: u.username,
            avatar: u.avatar,
            role: u.role,
            isBanned: u.isBanned,
            xp: u.xp,
            level: u.level,
            createdAt: u.createdAt,
            pollsCount: u._count.polls,
            reportsCount: u._count.reports,
        }))
    }

    /** Заблокировать пользователя */
    async banUser(userId: string) {
        await prisma.user.update({
            where: { id: userId },
            data: { isBanned: true },
        })
    }

    /** Разблокировать пользователя */
    async unbanUser(userId: string) {
        await prisma.user.update({
            where: { id: userId },
            data: { isBanned: false },
        })
    }

    /** Сгенерировать новый пароль для пользователя */
    async generatePassword(userId: string) {
        const newPassword = crypto.randomBytes(6).toString('hex') // 12 символов
        const hashedPassword = await bcrypt.hash(newPassword, 10)

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        })

        return newPassword
    }

    /** Получить опросы конкретного пользователя */
    async getUserPolls(userId: string) {
        return prisma.poll.findMany({
            where: { userId },
            include: {
                options: true,
                _count: {
                    select: { votes: true, reports: true, favorites: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        })
    }

    /** Модерация поста: одобрить / отклонить / скрыть */
    async moderatePoll(pollId: string, action: 'approve' | 'reject' | 'hide') {
        switch (action) {
            case 'approve':
                await prisma.poll.update({
                    where: { id: pollId },
                    data: { isHidden: false, status: 'active' },
                })
                break
            case 'reject':
            case 'hide':
                await prisma.poll.update({
                    where: { id: pollId },
                    data: { isHidden: true },
                })
                break
        }
    }

    /** Получить жалобы с фильтром по статусу */
    async getReports(status?: string) {
        const where = status && status !== 'all' ? { status } : {}

        return prisma.report.findMany({
            where,
            include: {
                poll: {
                    select: { id: true, title: true, imageUrl: true, userId: true }
                },
                user: {
                    select: { id: true, username: true, email: true, avatar: true }
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
        })
    }

    /** Обработать жалобу */
    async resolveReport(reportId: string, action: 'dismiss' | 'hide_post' | 'warn' | 'ban') {
        const report = await prisma.report.findUnique({
            where: { id: reportId },
            include: { poll: true },
        })

        if (!report) throw new Error('Report not found')

        // Обновляем статус жалобы
        await prisma.report.update({
            where: { id: reportId },
            data: { status: action === 'dismiss' ? 'dismissed' : 'resolved' },
        })

        // Скрыть пост (без бана и предупреждения)
        if (action === 'hide_post') {
            await prisma.poll.update({
                where: { id: report.pollId },
                data: { isHidden: true },
            })
        }

        // При предупреждении — скрываем пост
        if (action === 'warn') {
            await prisma.poll.update({
                where: { id: report.pollId },
                data: { isHidden: true },
            })
        }

        // При бане — блокируем автора поста и скрываем пост
        if (action === 'ban') {
            await prisma.user.update({
                where: { id: report.poll.userId },
                data: { isBanned: true },
            })
            await prisma.poll.update({
                where: { id: report.pollId },
                data: { isHidden: true },
            })
        }
    }

    /** Создать жалобу (вызывается из мобильного API) */
    async createReport(userId: string, pollId: string, reason: string) {
        // Проверяем, существует ли уже жалоба от этого пользователя
        const existingReport = await prisma.report.findFirst({
            where: { userId, pollId }
        })

        if (existingReport) {
            throw new Error('Вы уже жаловались на этот опрос')
        }

        const report = await prisma.report.create({
            data: { userId, pollId, reason },
        })

        // Проверяем общее количество жалоб на этот пост
        const totalReports = await prisma.report.count({
            where: { pollId }
        })

        // Автоматически скрываем пост, если жалоб >= 3 (например, пока поставим 3 для продакшена)
        const REPORT_THRESHOLD = 3
        if (totalReports >= REPORT_THRESHOLD) {
            await prisma.poll.update({
                where: { id: pollId },
                data: { isHidden: true }
            })
        }

        return report
    }
}
