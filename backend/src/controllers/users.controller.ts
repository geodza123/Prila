import { FastifyRequest, FastifyReply } from 'fastify'
import { FollowsService } from '../services/follows.service'
import { prisma } from '../lib/prisma'

const followsService = new FollowsService()

export class UsersController {
  /**
   * Get user profile by ID
   * GET /api/users/:id
   */
  async getUserProfile(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params
      const currentUserId = (request as any).userId // May be undefined if not authenticated

      const profile = await followsService.getUserProfile(id, currentUserId)

      return reply.send(profile)
    } catch (error: any) {
      request.log.error('Get user profile error:', error)

      if (error.message === 'User not found') {
        return reply.code(404).send({
          error: 'Not Found',
          message: error.message
        })
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get user profile'
      })
    }
  }

  /**
   * Get user's polls
   * GET /api/users/:id/polls
   */
  async getUserPolls(
    request: FastifyRequest<{
      Params: { id: string }
      Querystring: { limit?: string; offset?: string }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params
      const currentUserId = (request as any).userId
      const limit = parseInt(request.query.limit || '20')
      const offset = parseInt(request.query.offset || '0')

      // Check if user exists
      const user = await prisma.user.findUnique({ where: { id } })
      if (!user) {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'User not found'
        })
      }

      const polls = await prisma.poll.findMany({
        where: { userId: id, status: 'active' },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar: true,
              level: true
            }
          },
          options: {
            orderBy: { order: 'asc' }
          },
          _count: {
            select: { votes: true, favorites: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      })

      // Get user's votes and favorites if authenticated
      let userVotes: any[] = []
      let userFavorites: any[] = []

      if (currentUserId) {
        const pollIds = polls.map(p => p.id)

        userVotes = await prisma.vote.findMany({
          where: {
            userId: currentUserId,
            pollId: { in: pollIds }
          }
        })

        userFavorites = await prisma.favorite.findMany({
          where: {
            userId: currentUserId,
            pollId: { in: pollIds }
          }
        })
      }

      // Format polls
      const formattedPolls = polls.map(poll => {
        const userVote = userVotes.find(v => v.pollId === poll.id)
        const userFavorite = userFavorites.find(f => f.pollId === poll.id)
        const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votesCount, 0)

        return {
          id: poll.id,
          title: poll.title,
          category: poll.category,
          imageUrl: poll.imageUrl,
          isOfficial: poll.isOfficial,
          status: poll.status,
          createdAt: poll.createdAt,
          creator: poll.user,
          options: poll.options.map(opt => ({
            id: opt.id,
            text: opt.text,
            imageUrl: opt.imageUrl,
            order: opt.order,
            voteCount: opt.votesCount
          })),
          totalVotes,
          hasVoted: !!userVote,
          votedOptionId: userVote?.optionId || null,
          isFavorite: !!userFavorite
        }
      })

      const total = await prisma.poll.count({
        where: { userId: id, status: 'active' }
      })

      return reply.send({
        polls: formattedPolls,
        total
      })
    } catch (error: any) {
      request.log.error('Get user polls error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to get user polls'
      })
    }
  }
}
