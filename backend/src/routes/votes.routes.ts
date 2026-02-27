import { FastifyInstance } from 'fastify'
import { VotesController } from '../controllers/votes.controller'
import { authMiddleware } from '../middleware/auth'

const votesController = new VotesController()

export default async function votesRoutes(app: FastifyInstance) {
  // All routes require authentication
  app.addHook('preHandler', authMiddleware)

  // POST /votes - Vote on a poll
  app.post('/', votesController.vote.bind(votesController))

  // GET /votes/history - Get voting history
  app.get('/history', votesController.getHistory.bind(votesController))

  // PUT /votes/:pollId - Change vote within 5-min window
  app.put('/:pollId', votesController.changeVote.bind(votesController))
}
