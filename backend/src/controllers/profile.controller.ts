import { FastifyReply, FastifyRequest } from 'fastify'
import { ProfileService } from '../services/profile.service'
import { UpdateProfileRequest } from '../types'

const profileService = new ProfileService()

export class ProfileController {
  // GET /profile
  async getProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId
      const profile = await profileService.getProfile(userId)

      return reply.send(profile)
    } catch (error: any) {
      console.error('Get profile error:', error)
      return reply.code(404).send({
        error: 'Not Found',
        message: error.message || 'Profile not found'
      })
    }
  }

  // PATCH /profile
  async updateProfile(
    request: FastifyRequest<{ Body: UpdateProfileRequest }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const profile = await profileService.updateProfile(userId, request.body)

      return reply.send(profile)
    } catch (error: any) {
      console.error('Update profile error:', error)
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message || 'Failed to update profile'
      })
    }
  }

  // GET /profile/leaderboard
  async getLeaderboard(
    request: FastifyRequest<{
      Querystring: {
        period?: 'week' | 'month' | 'all'
        limit?: string
      }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { period = 'all', limit } = request.query

      const leaderboard = await profileService.getLeaderboard(
        period,
        limit ? parseInt(limit) : 50
      )

      return reply.send(leaderboard)
    } catch (error) {
      console.error('Get leaderboard error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch leaderboard'
      })
    }
  }

  // GET /profile/rank
  async getRank(
    request: FastifyRequest<{
      Querystring: {
        period?: 'week' | 'month' | 'all'
      }
    }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { period = 'all' } = request.query

      const rank = await profileService.getUserRank(userId, period)

      return reply.send(rank)
    } catch (error: any) {
      console.error('Get rank error:', error)
      return reply.code(404).send({
        error: 'Not Found',
        message: error.message || 'Failed to get rank'
      })
    }
  }

  // DELETE /profile - Delete account
  async deleteAccount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId

      await profileService.deleteAccount(userId)

      return reply.send({
        success: true,
        message: 'Account has been deleted successfully'
      })
    } catch (error: any) {
      console.error('Delete account error:', error)

      if (error.message === 'User not found') {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'User not found'
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete account'
      })
    }
  }
}
