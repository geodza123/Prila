import { prisma } from '../lib/prisma'
import { notificationsService } from './notifications.service'

export class MessagesService {
    /**
     * Проверяет, может ли sender написать recipient:
     * - recipient разрешил сообщения (allowMessages)
     * - sender подписан на recipient
     */
    async canMessage(senderId: string, recipientId: string): Promise<boolean> {
        if (senderId === recipientId) return false

        const [recipient, isFollowing] = await Promise.all([
            prisma.user.findUnique({
                where: { id: recipientId },
                select: { allowMessages: true }
            }),
            prisma.follow.findUnique({
                where: {
                    followerId_followingId: {
                        followerId: senderId,
                        followingId: recipientId
                    }
                }
            })
        ])

        return !!recipient?.allowMessages && !!isFollowing
    }

    /**
     * Найти существующий диалог между двумя юзерами или создать новый
     */
    async getOrCreateConversation(userId1: string, userId2: string) {
        // Ищем существующий диалог где оба юзера — участники
        const existing = await prisma.conversation.findFirst({
            where: {
                AND: [
                    { participants: { some: { userId: userId1 } } },
                    { participants: { some: { userId: userId2 } } }
                ]
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, username: true, avatar: true, level: true }
                        }
                    }
                }
            }
        })

        if (existing) return existing

        // Создаём новый
        return prisma.conversation.create({
            data: {
                participants: {
                    create: [
                        { userId: userId1 },
                        { userId: userId2 }
                    ]
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, username: true, avatar: true, level: true }
                        }
                    }
                }
            }
        })
    }

    /**
     * Отправить сообщение
     */
    async sendMessage(senderId: string, conversationId: string, content: string) {
        // Проверяем что sender — участник диалога
        const participant = await prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: { conversationId, userId: senderId }
            }
        })

        if (!participant) throw new Error('Not a participant of this conversation')

        const message = await prisma.message.create({
            data: {
                content,
                conversationId,
                senderId
            },
            include: {
                sender: {
                    select: { id: true, username: true, avatar: true }
                }
            }
        })

        // Обновляем updatedAt диалога для сортировки по последнему сообщению
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() }
        })

        // Push-уведомление получателям (fire-and-forget)
        this.getConversationParticipants(conversationId).then(participants => {
            for (const p of participants) {
                if (p.userId !== senderId) {
                    notificationsService.notifyNewMessage(
                        p.userId,
                        message.sender.username || 'Пользователь',
                        content,
                        conversationId
                    )
                }
            }
        })

        return message
    }

    /**
     * Список диалогов пользователя с последним сообщением и счётчиком непрочитанных
     */
    async getConversations(userId: string) {
        const conversations = await prisma.conversation.findMany({
            where: {
                participants: { some: { userId } }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, username: true, avatar: true, level: true }
                        }
                    }
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: {
                        sender: {
                            select: { id: true, username: true }
                        }
                    }
                }
            },
            orderBy: { updatedAt: 'desc' }
        })

        // Дополняем счётчиком непрочитанных
        const result = await Promise.all(
            conversations.map(async (conv) => {
                const myParticipant = conv.participants.find(p => p.userId === userId)
                const lastReadAt = myParticipant?.lastReadAt

                const unreadCount = await prisma.message.count({
                    where: {
                        conversationId: conv.id,
                        senderId: { not: userId },
                        ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {})
                    }
                })

                // Собеседник (не я)
                const otherParticipant = conv.participants.find(p => p.userId !== userId)

                return {
                    id: conv.id,
                    updatedAt: conv.updatedAt,
                    otherUser: otherParticipant?.user || null,
                    lastMessage: conv.messages[0] || null,
                    unreadCount
                }
            })
        )

        return result
    }

    /**
     * Сообщения диалога (cursor pagination)
     */
    async getMessages(conversationId: string, userId: string, cursor?: string, limit = 30) {
        // Проверяем что юзер — участник
        const participant = await prisma.conversationParticipant.findUnique({
            where: {
                conversationId_userId: { conversationId, userId }
            }
        })

        if (!participant) throw new Error('Not a participant of this conversation')

        const messages = await prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'desc' },
            take: limit + 1,
            ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
            include: {
                sender: {
                    select: { id: true, username: true, avatar: true }
                }
            }
        })

        const hasMore = messages.length > limit
        const items = hasMore ? messages.slice(0, limit) : messages

        return {
            messages: items,
            nextCursor: hasMore ? items[items.length - 1].id : null
        }
    }

    /**
     * Пометить сообщения как прочитанные
     */
    async markAsRead(conversationId: string, userId: string) {
        await prisma.conversationParticipant.update({
            where: {
                conversationId_userId: { conversationId, userId }
            },
            data: { lastReadAt: new Date() }
        })

        return { success: true }
    }

    /**
   * Получить участников диалога (для socket handler)
   */
    async getConversationParticipants(conversationId: string) {
        return prisma.conversationParticipant.findMany({
            where: { conversationId },
            select: { userId: true }
        })
    }

    /**
     * Общее количество непрочитанных сообщений (для бейджа)
     */
    async getTotalUnreadCount(userId: string): Promise<number> {
        const participants = await prisma.conversationParticipant.findMany({
            where: { userId },
            select: { conversationId: true, lastReadAt: true }
        })

        if (participants.length === 0) return 0

        let total = 0
        for (const p of participants) {
            const count = await prisma.message.count({
                where: {
                    conversationId: p.conversationId,
                    senderId: { not: userId },
                    ...(p.lastReadAt ? { createdAt: { gt: p.lastReadAt } } : {})
                }
            })
            total += count
        }

        return total
    }
}

export const messagesService = new MessagesService()
