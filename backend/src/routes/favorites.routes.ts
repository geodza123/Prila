import { FastifyInstance } from 'fastify'
import { FavoritesController } from '../controllers/favorites.controller'
import { authMiddleware } from '../middleware/auth'

const favoritesController = new FavoritesController()

export default async function favoritesRoutes(app: FastifyInstance) {
  // All routes require authentication
  app.addHook('preHandler', authMiddleware)

  // GET /favorites - Get all favorites
  app.get('/', favoritesController.getFavorites.bind(favoritesController))

  // POST /favorites - Add to favorites
  app.post('/', favoritesController.addFavorite.bind(favoritesController))

  // DELETE /favorites/:pollId - Remove from favorites
  app.delete('/:pollId', favoritesController.removeFavorite.bind(favoritesController))

  // GET /favorites/:pollId/check - Check if favorited
  app.get('/:pollId/check', favoritesController.checkFavorite.bind(favoritesController))
}
