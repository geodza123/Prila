import { FastifyReply, FastifyRequest } from 'fastify'
import { messagesService } from '../services/messages.service'

export class MessagesController {
    /**
     * GET /messages/conversations — список диалогов
     */
    async getConversations(request: FastifyRequest, reply: FastifyReply) {
        try {
            const userId = (request as any).userId
            const conversations = await messagesService.getConversations(userId)
            return reply.send(conversations)
        } catch (error: any) {
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * POST /messages/conversations — создать или найти диалог
     */
    async createConversation(
        request: FastifyRequest<{ Body: { userId: string } }>,
        reply: FastifyReply
    ) {
        try {
            const senderId = (request as any).userId
            const { userId: recipientId } = request.body

            if (!recipientId) {
                return reply.code(400).send({ error: 'Bad Request', message: 'userId is required' })
            }

            if (senderId === recipientId) {
                return reply.code(400).send({ error: 'Bad Request', message: 'Cannot message yourself' })
            }

            // Проверяем: подписчик + allowMessages
            const canMessage = await messagesService.canMessage(senderId, recipientId)
            if (!canMessage) {
                return reply.code(403).send({
                    error: 'Forbidden',
                    message: 'Cannot message this user'
                })
            }

            const conversation = await messagesService.getOrCreateConversation(senderId, recipientId)
            return reply.send(conversation)
        } catch (error: any) {
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * GET /messages/conversations/:id — сообщения диалога
     */
    async getMessages(
        request: FastifyRequest<{ Params: { id: string }; Querystring: { cursor?: string } }>,
        reply: FastifyReply
    ) {
        try {
            const userId = (request as any).userId
            const { id: conversationId } = request.params
            const { cursor } = request.query

            const result = await messagesService.getMessages(conversationId, userId, cursor)
            return reply.send(result)
        } catch (error: any) {
            if (error.message === 'Not a participant of this conversation') {
                return reply.code(403).send({ error: 'Forbidden', message: error.message })
            }
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * POST /messages/conversations/:id/read — пометить прочитанным
     */
    async markAsRead(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply
    ) {
        try {
            const userId = (request as any).userId
            const { id: conversationId } = request.params

            const result = await messagesService.markAsRead(conversationId, userId)
            return reply.send(result)
        } catch (error: any) {
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * POST /messages/conversations/:id/send — отправить сообщение (REST fallback)
     */
    async sendMessage(
        request: FastifyRequest<{ Params: { id: string }; Body: { content: string } }>,
        reply: FastifyReply
    ) {
        try {
            const userId = (request as any).userId
            const { id: conversationId } = request.params
            const { content } = request.body

            if (!content?.trim()) {
                return reply.code(400).send({ error: 'Bad Request', message: 'Content is required' })
            }

            const message = await messagesService.sendMessage(userId, conversationId, content.trim())
            return reply.send(message)
        } catch (error: any) {
            if (error.message === 'Not a participant of this conversation') {
                return reply.code(403).send({ error: 'Forbidden', message: error.message })
            }
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * GET /messages/unread-count — кол-во непрочитанных (для бейджа)
     */
    async getUnreadCount(request: FastifyRequest, reply: FastifyReply) {
        try {
            const userId = (request as any).userId
            const count = await messagesService.getTotalUnreadCount(userId)
            return reply.send({ count })
        } catch (error: any) {
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }

    /**
     * GET /messages/can-message/:userId — может ли текущий юзер написать данному
     */
    async canMessage(
        request: FastifyRequest<{ Params: { userId: string } }>,
        reply: FastifyReply
    ) {
        try {
            const senderId = (request as any).userId
            const { userId: recipientId } = request.params

            const canMessage = await messagesService.canMessage(senderId, recipientId)
            return reply.send({ canMessage })
        } catch (error: any) {
            return reply.code(500).send({ error: 'Internal Server Error', message: error.message })
        }
    }
}

export const messagesController = new MessagesController()
