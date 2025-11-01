import { prisma } from '../lib/prisma'

export class FavoritesService {
  // Add poll to favorites
  async addFavorite(userId: string, pollId: string) {
    // Check if poll exists
    const poll = await prisma.poll.findUnique({
      where: { id: pollId }
    })

    if (!poll) {
      throw new Error('Poll not found')
    }

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: {
        pollId_userId: {
          pollId,
          userId
        }
      }
    })

    if (existing) {
      throw new Error('Poll already in favorites')
    }

    const favorite = await prisma.favorite.create({
      data: {
        pollId,
        userId
      }
    })

    return favorite
  }

  // Remove poll from favorites
  async removeFavorite(userId: string, pollId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: {
        pollId_userId: {
          pollId,
          userId
        }
      }
    })

    if (!favorite) {
      throw new Error('Favorite not found')
    }

    await prisma.favorite.delete({
      where: { id: favorite.id }
    })

    return { success: true }
  }

  // Get user's favorite polls
  async getFavorites(userId: string) {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        poll: {
          include: {
            options: true,
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            },
            _count: {
              select: {
                votes: true,
                favorites: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return favorites.map(fav => fav.poll)
  }

  // Check if poll is favorited by user
  async isFavorited(userId: string, pollId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: {
        pollId_userId: {
          pollId,
          userId
        }
      }
    })

    return !!favorite
  }
}
