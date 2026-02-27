import { FastifyReply, FastifyRequest } from 'fastify'
import { VotesService } from '../services/votes.service'
import { VoteRequest } from '../types'

const votesService = new VotesService()

export class VotesController {
  // POST /votes
  async vote(
    request: FastifyRequest<{ Body: VoteRequest }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { pollId, optionId } = request.body

      if (!pollId || !optionId) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'pollId and optionId are required'
        })
      }

      const vote = await votesService.vote(userId, pollId, optionId)

      return reply.code(201).send(vote)
    } catch (error: any) {
      console.error('Vote error:', error)
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message || 'Failed to vote'
      })
    }
  }

  // GET /votes/history
  async getHistory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId
      const history = await votesService.getVotingHistory(userId)

      return reply.send(history)
    } catch (error) {
      console.error('Get voting history error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch voting history'
      })
    }
  }

  // PUT /votes/:pollId — изменить голос в течение 5 мин
  async changeVote(
    request: FastifyRequest<{ Params: { pollId: string }; Body: { optionId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { pollId } = request.params
      const { optionId } = request.body

      if (!optionId) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'optionId is required'
        })
      }

      const vote = await votesService.changeVote(userId, pollId, optionId)

      return reply.send(vote)
    } catch (error: any) {
      console.error('Change vote error:', error)
      const statusCode = error.message === 'Vote change time expired' ? 403 : 400
      return reply.code(statusCode).send({
        error: statusCode === 403 ? 'Forbidden' : 'Bad Request',
        message: error.message || 'Failed to change vote'
      })
    }
  }
}
