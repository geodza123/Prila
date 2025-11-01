import { FastifyInstance } from 'fastify'
import { PollsController } from '../controllers/polls.controller'
import { authMiddleware } from '../middleware/auth'

const pollsController = new PollsController()

export default async function pollsRoutes(app: FastifyInstance) {
  // GET /polls - Get all polls (with filters)
  app.get('/', pollsController.getPolls.bind(pollsController))

  // GET /polls/my - Get user's created polls (requires auth)
  app.get('/my', {
    preHandler: authMiddleware
  }, pollsController.getMyPolls.bind(pollsController))

  // GET /polls/:id - Get single poll
  app.get('/:id', pollsController.getPoll.bind(pollsController))

  // POST /polls - Create new poll (requires auth)
  app.post('/', {
    preHandler: authMiddleware
  }, pollsController.createPoll.bind(pollsController))

  // DELETE /polls/:id - Delete poll (requires auth)
  app.delete('/:id', {
    preHandler: authMiddleware
  }, pollsController.deletePoll.bind(pollsController))
}
