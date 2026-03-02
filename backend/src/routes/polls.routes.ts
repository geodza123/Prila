import { FastifyInstance } from 'fastify'
import { PollsController } from '../controllers/polls.controller'
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth'
import { CreatePollRequest } from '../types'

const pollsController = new PollsController()

interface GetPollsQuery {
  category?: string
  sort?: 'new' | 'popular' | 'trending'
  status?: 'active' | 'completed'
  isOfficial?: string
  limit?: string
  offset?: string
}

interface PollParams {
  id: string
}

export default async function pollsRoutes(app: FastifyInstance) {
  // GET /polls - Get all polls (with filters) - uses optional auth to show user's votes/favorites
  app.get<{ Querystring: GetPollsQuery }>('/', {
    preHandler: optionalAuthMiddleware
  }, (request, reply) => pollsController.getPolls(request, reply))

  // GET /polls/my - Get user's created polls (requires auth)
  app.get('/my', {
    preHandler: authMiddleware
  }, (request, reply) => pollsController.getMyPolls(request, reply))

  // GET /polls/:id - Get single poll (optional auth to show user's vote/favorite status)
  app.get<{ Params: PollParams }>('/:id', {
    preHandler: optionalAuthMiddleware
  }, (request, reply) => pollsController.getPoll(request, reply))

  // POST /polls - Create new poll (requires auth)
  app.post<{ Body: CreatePollRequest }>('/', {
    preHandler: authMiddleware
  }, (request, reply) => pollsController.createPoll(request, reply))

  // DELETE /polls/:id - Delete poll (requires auth)
  app.delete<{ Params: PollParams }>('/:id', {
    preHandler: authMiddleware
  }, (request, reply) => pollsController.deletePoll(request, reply))

  // POST /polls/:id/hide - Hide poll ("Not interested") (requires auth)
  app.post<{ Params: PollParams }>('/:id/hide', {
    preHandler: authMiddleware
  }, (request, reply) => pollsController.hidePoll(request, reply))

  // POST /polls/:id/report - Report poll (requires auth)
  app.post<{ Params: PollParams; Body: { reason: string } }>('/:id/report', {
    preHandler: authMiddleware
  }, (request, reply) => pollsController.reportPoll(request, reply))
}
