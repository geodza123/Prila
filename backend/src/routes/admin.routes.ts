import { FastifyInstance } from 'fastify'
import { AdminController } from '../controllers/admin.controller'
import { adminAuthMiddleware } from '../middleware/adminAuth'

const adminController = new AdminController()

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
}
