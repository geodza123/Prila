import { FastifyInstance } from 'fastify'
import { messagesController } from '../controllers/messages.controller'
import { authMiddleware } from '../middleware/auth'

export default async function messagesRoutes(app: FastifyInstance) {
    // Все роуты требуют аутентификации
    app.addHook('onRequest', authMiddleware)

    // Список диалогов
    app.get('/conversations', messagesController.getConversations.bind(messagesController))

    // Создать/найти диалог по userId
    app.post('/conversations', messagesController.createConversation.bind(messagesController))

    // Сообщения диалога
    app.get('/conversations/:id', messagesController.getMessages.bind(messagesController))

    // Отправить сообщение (REST fallback, основной — через WebSocket)
    app.post('/conversations/:id/send', messagesController.sendMessage.bind(messagesController))

    // Пометить прочитанным
    app.post('/conversations/:id/read', messagesController.markAsRead.bind(messagesController))

    // Кол-во непрочитанных (для бейджа)
    app.get('/unread-count', messagesController.getUnreadCount.bind(messagesController))

    // Может ли написать юзеру
    app.get('/can-message/:userId', messagesController.canMessage.bind(messagesController))
}
