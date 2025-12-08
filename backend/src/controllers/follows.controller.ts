import { FastifyRequest, FastifyReply } from 'fastify'
import { FollowsService } from '../services/follows.service'

const followsService = new FollowsService()

export class FollowsController {
  /**
   * Follow a user
   * POST /api/follows/:userId
   */
  async follow(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = (request as any).userId
      const { userId } = request.params

      const result = await followsService.follow(currentUserId, userId)

      return reply.code(201).send({
        success: true,
        message: 'Successfully followed user',
        data: result
      })
    } catch (error: any) {
      request.log.error('Follow error:', error)

      if (error.message === 'Cannot follow yourself') {
        return reply.code(400).send({
          error: 'Bad Request',
          message: error.message
        })
      }

      if (error.message === 'User not found') {
        return reply.code(404).send({
          error: 'Not Found',
          message: error.message
        })
      }

      if (error.message === 'Already following this user') {
        return reply.code(409).send({
          error: 'Conflict',
          message: error.message
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to follow user'
      })
    }
  }

  /**
   * Unfollow a user
   * DELETE /api/follows/:userId
   */
  async unfollow(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = (request as any).userId
      const { userId } = request.params

      await followsService.unfollow(currentUserId, userId)

      return reply.send({
        success: true,
        message: 'Successfully unfollowed user'
      })
    } catch (error: any) {
      request.log.error('Unfollow error:', error)

      if (error.message === 'Not following this user') {
        return reply.code(404).send({
          error: 'Not Found',
          message: error.message
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to unfollow user'
      })
    }
  }

  /**
   * Check if following a user
   * GET /api/follows/:userId/check
   */
  async checkFollowing(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = (request as any).userId
      const { userId } = request.params

      const isFollowing = await followsService.isFollowing(currentUserId, userId)

      return reply.send({ isFollowing })
    } catch (error: any) {
      request.log.error('Check following error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to check following status'
      })
    }
  }

  /**
   * Get followers of a user
   * GET /api/follows/:userId/followers
   */
  async getFollowers(
    request: FastifyRequest<{
      Params: { userId: string }
      Querystring: { limit?: string; offset?: string }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params
      const limit = parseInt(request.query.limit || '50')
      const offset = parseInt(request.query.offset || '0')

      const result = await followsService.getFollowers(userId, limit, offset)

      return reply.send(result)
    } catch (error: any) {
      request.log.error('Get followers error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get followers'
      })
    }
  }

  /**
   * Get users that a user is following
   * GET /api/follows/:userId/following
   */
  async getFollowing(
    request: FastifyRequest<{
      Params: { userId: string }
      Querystring: { limit?: string; offset?: string }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params
      const limit = parseInt(request.query.limit || '50')
      const offset = parseInt(request.query.offset || '0')

      const result = await followsService.getFollowing(userId, limit, offset)

      return reply.send(result)
    } catch (error: any) {
      request.log.error('Get following error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get following'
      })
    }
  }

  /**
   * Get my followers
   * GET /api/follows/me/followers
   */
  async getMyFollowers(
    request: FastifyRequest<{
      Querystring: { limit?: string; offset?: string }
    }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = (request as any).userId
      const limit = parseInt(request.query.limit || '50')
      const offset = parseInt(request.query.offset || '0')

      const result = await followsService.getFollowers(currentUserId, limit, offset)

      return reply.send(result)
    } catch (error: any) {
      request.log.error('Get my followers error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get followers'
      })
    }
  }

  /**
   * Get users I'm following
   * GET /api/follows/me/following
   */
  async getMyFollowing(
    request: FastifyRequest<{
      Querystring: { limit?: string; offset?: string }
    }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = (request as any).userId
      const limit = parseInt(request.query.limit || '50')
      const offset = parseInt(request.query.offset || '0')

      const result = await followsService.getFollowing(currentUserId, limit, offset)

      return reply.send(result)
    } catch (error: any) {
      request.log.error('Get my following error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get following'
      })
    }
  }
}
