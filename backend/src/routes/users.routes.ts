import { FastifyInstance } from 'fastify'
import { UsersController } from '../controllers/users.controller'
import { optionalAuthenticate } from '../middleware/auth'

const usersController = new UsersController()

export default async function usersRoutes(app: FastifyInstance) {
  // These routes use optional authentication - works for both guests and logged-in users
  app.addHook('preHandler', optionalAuthenticate)

  // Get user profile
  app.get('/:id', usersController.getUserProfile.bind(usersController))

  // Get user's polls
  app.get('/:id/polls', usersController.getUserPolls.bind(usersController))
}
