import { FastifyInstance } from 'fastify'
import { FollowsController } from '../controllers/follows.controller'
import { authenticate } from '../middleware/auth'

const followsController = new FollowsController()

export default async function followsRoutes(app: FastifyInstance) {
  // All routes require authentication
  app.addHook('preHandler', authenticate)

  // My followers/following
  app.get('/me/followers', followsController.getMyFollowers.bind(followsController))
  app.get('/me/following', followsController.getMyFollowing.bind(followsController))

  // Follow/unfollow user
  app.post('/:userId', followsController.follow.bind(followsController))
  app.delete('/:userId', followsController.unfollow.bind(followsController))

  // Check if following
  app.get('/:userId/check', followsController.checkFollowing.bind(followsController))

  // Get user's followers/following (public)
  app.get('/:userId/followers', followsController.getFollowers.bind(followsController))
  app.get('/:userId/following', followsController.getFollowing.bind(followsController))
}
