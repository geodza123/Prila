import { PrismaClient } from '@prisma/client'
import { notificationsService } from './notifications.service'

const prisma = new PrismaClient()

export class CommentsService {
    async getComments(pollId: string, limit = 50, offset = 0) {
        const [comments, total] = await Promise.all([
            prisma.comment.findMany({
                where: { pollId },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
                include: {
                    user: {
                        select: {
                            id: true,
                            username: true,
                            avatar: true,
                            level: true,
                        }
                    }
                }
            }),
            prisma.comment.count({ where: { pollId } })
        ])

        return {
            comments: comments.map(c => ({
                id: c.id,
                text: c.text,
                createdAt: c.createdAt,
                pollId: c.pollId,
                user: c.user,
            })),
            total,
        }
    }

    async createComment(userId: string, pollId: string, text: string) {
        if (!text || text.trim().length === 0) {
            throw new Error('Comment text is required')
        }
        if (text.length > 500) {
            throw new Error('Comment must be 500 characters or less')
        }

        const poll = await prisma.poll.findUnique({ where: { id: pollId } })
        if (!poll) {
            throw new Error('Poll not found')
        }

        const comment = await prisma.comment.create({
            data: {
                text: text.trim(),
                userId,
                pollId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        avatar: true,
                        level: true,
                    }
                }
            }
        })

        // Push-уведомление автору опроса (если не сам себе)
        if (poll.userId !== userId) {
            notificationsService.notifyNewComment(
                poll.userId,
                comment.user.username || 'Пользователь',
                poll.title,
                pollId
            )
        }

        return {
            id: comment.id,
            text: comment.text,
            createdAt: comment.createdAt,
            pollId: comment.pollId,
            user: comment.user,
        }
    }

    async deleteComment(userId: string, commentId: string) {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
            include: { poll: { select: { userId: true } } }
        })

        if (!comment) {
            throw new Error('Comment not found')
        }

        // Удалить может автор комментария или автор опроса
        if (comment.userId !== userId && comment.poll.userId !== userId) {
            throw new Error('Not authorized to delete this comment')
        }

        await prisma.comment.delete({ where: { id: commentId } })
        return { success: true }
    }
}

export const commentsService = new CommentsService()
