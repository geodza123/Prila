import { FastifyInstance } from 'fastify'
import { ProfileController } from '../controllers/profile.controller'
import { authMiddleware } from '../middleware/auth'

const profileController = new ProfileController()

export default async function profileRoutes(app: FastifyInstance) {
  // All routes require authentication
  app.addHook('preHandler', authMiddleware)

  // GET /profile - Get current user profile
  app.get('/', profileController.getProfile.bind(profileController))

  // PATCH /profile - Update profile
  app.patch('/', profileController.updateProfile.bind(profileController))

  // GET /profile/leaderboard - Get leaderboard
  app.get('/leaderboard', profileController.getLeaderboard.bind(profileController))

  // GET /profile/rank - Get user's rank
  app.get('/rank', profileController.getRank.bind(profileController))

  // DELETE /profile - Delete account
  app.delete('/', profileController.deleteAccount.bind(profileController))
}
