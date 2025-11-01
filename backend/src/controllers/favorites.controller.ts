import { FastifyRequest, FastifyReply } from 'fastify'
import { FavoritesService } from '../services/favorites.service'

const favoritesService = new FavoritesService()

export class FavoritesController {
  // POST /favorites
  async addFavorite(
    request: FastifyRequest<{ Body: { pollId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { pollId } = request.body

      if (!pollId) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'pollId is required'
        })
      }

      const favorite = await favoritesService.addFavorite(userId, pollId)

      return reply.code(201).send(favorite)
    } catch (error: any) {
      console.error('Add favorite error:', error)
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message || 'Failed to add favorite'
      })
    }
  }

  // DELETE /favorites/:pollId
  async removeFavorite(
    request: FastifyRequest<{ Params: { pollId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { pollId } = request.params

      await favoritesService.removeFavorite(userId, pollId)

      return reply.send({ success: true })
    } catch (error: any) {
      console.error('Remove favorite error:', error)
      return reply.code(404).send({
        error: 'Not Found',
        message: error.message || 'Failed to remove favorite'
      })
    }
  }

  // GET /favorites
  async getFavorites(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = (request as any).userId
      const favorites = await favoritesService.getFavorites(userId)

      return reply.send(favorites)
    } catch (error) {
      console.error('Get favorites error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch favorites'
      })
    }
  }

  // GET /favorites/:pollId/check
  async checkFavorite(
    request: FastifyRequest<{ Params: { pollId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId
      const { pollId } = request.params

      const isFavorited = await favoritesService.isFavorited(userId, pollId)

      return reply.send({ isFavorited })
    } catch (error) {
      console.error('Check favorite error:', error)
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to check favorite status'
      })
    }
  }
}
