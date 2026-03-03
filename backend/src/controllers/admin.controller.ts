import { FastifyRequest, FastifyReply } from 'fastify'
import { AdminService } from '../services/admin.service'

const adminService = new AdminService()

export class AdminController {

    /** GET /admin/stats */
    async getStats(_request: FastifyRequest, reply: FastifyReply) {
        try {
            const stats = await adminService.getStats()
            return reply.send(stats)
        } catch (error) {
            console.error('Admin getStats error:', error)
            return reply.code(500).send({ error: 'Failed to fetch stats' })
        }
    }

    /** GET /admin/users?search= */
    async getUsers(
        request: FastifyRequest<{ Querystring: { search?: string } }>,
        reply: FastifyReply
    ) {
        try {
            const { search } = request.query
            const users = await adminService.getUsers(search)
            return reply.send({ users })
        } catch (error) {
            console.error('Admin getUsers error:', error)
            return reply.code(500).send({ error: 'Failed to fetch users' })
        }
    }

    /** POST /admin/users/:id/ban */
    async banUser(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply
    ) {
        try {
            const adminId = (request as any).userId
            if (adminId === request.params.id) {
                return reply.code(400).send({ error: 'Нельзя заблокировать самого себя' })
            }
            await adminService.banUser(request.params.id)
            return reply.send({ success: true, message: 'User banned' })
        } catch (error) {
            console.error('Admin banUser error:', error)
            return reply.code(500).send({ error: 'Failed to ban user' })
        }
    }

    /** POST /admin/users/:id/unban */
    async unbanUser(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply
    ) {
        try {
            await adminService.unbanUser(request.params.id)
            return reply.send({ success: true, message: 'User unbanned' })
        } catch (error) {
            console.error('Admin unbanUser error:', error)
            return reply.code(500).send({ error: 'Failed to unban user' })
        }
    }

    /** POST /admin/users/:id/generate-password */
    async generatePassword(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply
    ) {
        try {
            const newPassword = await adminService.generatePassword(request.params.id)
            return reply.send({ success: true, password: newPassword })
        } catch (error) {
            console.error('Admin generatePassword error:', error)
            return reply.code(500).send({ error: 'Failed to generate password' })
        }
    }

    /** GET /admin/users/:id/polls */
    async getUserPolls(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply
    ) {
        try {
            const polls = await adminService.getUserPolls(request.params.id)
            return reply.send({ polls })
        } catch (error) {
            console.error('Admin getUserPolls error:', error)
            return reply.code(500).send({ error: 'Failed to fetch user polls' })
        }
    }

    /** PATCH /admin/polls/:id/moderate */
    async moderatePoll(
        request: FastifyRequest<{
            Params: { id: string }
            Body: { action: 'approve' | 'reject' | 'hide' }
        }>,
        reply: FastifyReply
    ) {
        try {
            const { action } = request.body
            await adminService.moderatePoll(request.params.id, action)
            return reply.send({ success: true, message: `Poll ${action}d` })
        } catch (error) {
            console.error('Admin moderatePoll error:', error)
            return reply.code(500).send({ error: 'Failed to moderate poll' })
        }
    }

    /** GET /admin/reports?status= */
    async getReports(
        request: FastifyRequest<{ Querystring: { status?: string } }>,
        reply: FastifyReply
    ) {
        try {
            const { status } = request.query
            const reports = await adminService.getReports(status)
            return reply.send({ reports })
        } catch (error) {
            console.error('Admin getReports error:', error)
            return reply.code(500).send({ error: 'Failed to fetch reports' })
        }
    }

    /** PATCH /admin/reports/:id */
    async resolveReport(
        request: FastifyRequest<{
            Params: { id: string }
            Body: { action: 'dismiss' | 'warn' | 'ban' }
        }>,
        reply: FastifyReply
    ) {
        try {
            const { action } = request.body
            await adminService.resolveReport(request.params.id, action)
            return reply.send({ success: true, message: 'Report resolved' })
        } catch (error: any) {
            console.error('Admin resolveReport error:', error)
            return reply.code(400).send({ error: error.message || 'Failed to resolve report' })
        }
    }
}
