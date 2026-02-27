import { Socket, Server as SocketIOServer } from 'socket.io'
import { verifyToken } from '../lib/jwt'
import { messagesService } from '../services/messages.service'

// Маппинг userId -> socketId для доставки сообщений онлайн-юзерам
const onlineUsers = new Map<string, string>()

export function setupSocketHandlers(io: SocketIOServer) {
    // JWT-аутентификация при подключении
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token || socket.handshake.query?.token
        if (!token) {
            return next(new Error('Authentication required'))
        }

        try {
            const payload = verifyToken(token as string)
                ; (socket as any).userId = (payload as any).userId
            next()
        } catch {
            next(new Error('Invalid token'))
        }
    })

    io.on('connection', (socket: Socket) => {
        const userId = (socket as any).userId as string
        onlineUsers.set(userId, socket.id)

        // Сообщаем всем что юзер онлайн
        socket.broadcast.emit('user_online', { userId })

        /**
         * Войти в комнату диалога
         */
        socket.on('join_conversation', (conversationId: string) => {
            socket.join(`conv:${conversationId}`)
        })

        /**
         * Покинуть комнату диалога
         */
        socket.on('leave_conversation', (conversationId: string) => {
            socket.leave(`conv:${conversationId}`)
        })

        /**
         * Отправить сообщение
         */
        socket.on('send_message', async (data: { conversationId: string; content: string }, callback) => {
            try {
                const message = await messagesService.sendMessage(userId, data.conversationId, data.content.trim())

                // Отправляем в комнату диалога (включая отправителя)
                io.to(`conv:${data.conversationId}`).emit('new_message', message)

                // Если собеседник не в комнате, но онлайн — отправляем уведомление
                // (для обновления бейджа и списка диалогов)
                const conversation = await messagesService.getConversationParticipants(data.conversationId)
                for (const participant of conversation) {
                    if (participant.userId !== userId) {
                        const recipientSocketId = onlineUsers.get(participant.userId)
                        if (recipientSocketId) {
                            io.to(recipientSocketId).emit('conversation_updated', {
                                conversationId: data.conversationId,
                                lastMessage: message
                            })
                        }
                    }
                }

                if (callback) callback({ success: true, message })
            } catch (error: any) {
                if (callback) callback({ success: false, error: error.message })
            }
        })

        /**
         * Набирает текст
         */
        socket.on('typing_start', (conversationId: string) => {
            socket.to(`conv:${conversationId}`).emit('user_typing', {
                userId,
                conversationId,
                isTyping: true
            })
        })

        /**
         * Перестал набирать
         */
        socket.on('typing_stop', (conversationId: string) => {
            socket.to(`conv:${conversationId}`).emit('user_typing', {
                userId,
                conversationId,
                isTyping: false
            })
        })

        /**
         * Прочитал сообщения
         */
        socket.on('messages_read', async (conversationId: string) => {
            try {
                await messagesService.markAsRead(conversationId, userId)

                // Уведомляем собеседника о прочтении
                socket.to(`conv:${conversationId}`).emit('messages_read_ack', {
                    conversationId,
                    userId,
                    readAt: new Date().toISOString()
                })
            } catch {
                // Тихо игнорируем ошибки прочтения
            }
        })

        /**
         * Отключение
         */
        socket.on('disconnect', () => {
            onlineUsers.delete(userId)
            socket.broadcast.emit('user_offline', { userId })
        })
    })
}

/**
 * Проверка онлайн-статуса юзера
 */
export function isUserOnline(userId: string): boolean {
    return onlineUsers.has(userId)
}
