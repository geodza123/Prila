import { FastifyRequest, FastifyReply } from 'fastify'
import { PollsService } from '../services/polls.service'
import { CreatePollRequest } from '../types'

const pollsService = new PollsService()

export class PollsController {
  // GET /polls
  async getPolls(
    request: FastifyRequest<{
      Querystring: {
        category?: string
        sort?: 'new' | 'popular' | 'trending'
        status?: 'active' | 'completed'
        isOfficial?: string
        followingOnly?: string
        limit?: string
        offset?: string
      }
    }>,
    reply: FastifyReply
  ) {
    try {
      const { category, sort, status, isOfficial, followingOnly, limit, offset } = request.query
      const userId = (request as any).userId // From auth middleware (optional)

      const polls = await pollsService.getPolls({
        category,
        sort,
        status,
        isOfficial: isOfficial !== undefined ? isOfficial === 'true' : undefined,
        followingOnly: followingOnly === 'true',
        limit: limit ? parseInt(limit) : 20,
        offset: offset ? parseInt(offset) : 0,
        userId
      })

      return reply.send(polls)
    } catch (error) {
      console.error('Get polls error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch polls'
      })
    }
  }

  // GET /polls/:id
  async getPoll(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params
      const userId = (request as any).userId

      const poll = await pollsService.getPollById(id, userId)

      return reply.send(poll)
    } catch (error: any) {
      console.error('Get poll error:', error)
      return reply.code(404).send({
        error: 'Not Found',
        message: error.message || 'Poll not found'
      })
    }
  }

  // POST /polls
  async createPoll(
    request: FastifyRequest<{ Body: CreatePollRequest }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const poll = await pollsService.createPoll(userId, request.body)

      return reply.code(201).send(poll)
    } catch (error: any) {
      console.error('Create poll error:', error)
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message || 'Failed to create poll'
      })
    }
  }

  // GET /polls/my
  async getMyPolls(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId
      const polls = await pollsService.getUserPolls(userId)

      return reply.send(polls)
    } catch (error) {
      console.error('Get my polls error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch your polls'
      })
    }
  }

  // DELETE /polls/:id
  async deletePoll(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params
      const userId = (request as any).userId

      await pollsService.deletePoll(id, userId)

      return reply.send({ success: true })
    } catch (error: any) {
      console.error('Delete poll error:', error)
      return reply.code(403).send({
        error: 'Forbidden',
        message: error.message || 'Failed to delete poll'
      })
    }
  }
}
