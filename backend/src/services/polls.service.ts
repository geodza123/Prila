import { prisma } from '../lib/prisma'
import { CreatePollRequest } from '../types'

export class PollsService {
  // Get polls with filters
  async getPolls(filters: {
    category?: string
    sort?: 'new' | 'popular' | 'trending'
    status?: 'active' | 'completed'
    isOfficial?: boolean
    limit?: number
    offset?: number
    userId?: string
    followingOnly?: boolean // New: only show polls from followed users
  }) {
    const {
      category,
      sort = 'new',
      status,
      isOfficial,
      limit = 20,
      offset = 0,
      userId,
      followingOnly = false
    } = filters

    // If followingOnly, get list of followed user IDs
    let followingIds: string[] = []
    if (followingOnly && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true }
      })
      followingIds = following.map(f => f.followingId)
    }

    const polls = await prisma.poll.findMany({
      where: {
        isHidden: false, // Скрытые посты не показываем в ленте
        ...(category && { category }),
        ...(status && { status }),
        ...(isOfficial !== undefined && { isOfficial }),
        ...(followingOnly && followingIds.length > 0 && { userId: { in: followingIds } })
      },
      include: {
        options: {
          orderBy: { order: 'asc' }
        },
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true
          }
        },
        _count: {
          select: {
            votes: true,
            favorites: true
          }
        }
      },
      orderBy: sort === 'popular'
        ? { votes: { _count: 'desc' } }
        : { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    // Helper to format poll for API response
    const formatPoll = (poll: any, hasVoted: boolean, votedOptionId: string | null, isFavorite: boolean, isFollowingCreator: boolean) => ({
      id: poll.id,
      title: poll.title,
      category: poll.category,
      imageUrl: poll.imageUrl,
      isOfficial: poll.isOfficial,
      status: poll.status,
      endsAt: poll.endsAt,
      createdAt: poll.createdAt,
      creatorId: poll.userId,
      creator: {
        ...poll.user,
        isFollowing: isFollowingCreator
      },
      options: poll.options.map((opt: any) => ({
        id: opt.id,
        pollId: opt.pollId,
        text: opt.text,
        imageUrl: opt.imageUrl,
        voteCount: opt.votesCount,
        order: opt.order
      })),
      totalVotes: poll._count?.votes || 0,
      favoritesCount: poll._count?.favorites || 0,
      hasVoted,
      votedOptionId,
      isFavorite
    })

    // If user is authenticated, get their votes, favorites and following for these polls
    if (userId && polls.length > 0) {
      const pollIds = polls.map(p => p.id)
      const creatorIds = [...new Set(polls.map(p => p.userId))]

      // Get user's votes for these polls
      const userVotes = await prisma.vote.findMany({
        where: {
          userId,
          pollId: { in: pollIds }
        },
        select: {
          pollId: true,
          optionId: true
        }
      })

      // Get user's favorites for these polls
      const userFavorites = await prisma.favorite.findMany({
        where: {
          userId,
          pollId: { in: pollIds }
        },
        select: {
          pollId: true
        }
      })

      // Get user's following status for poll creators
      const userFollowing = await prisma.follow.findMany({
        where: {
          followerId: userId,
          followingId: { in: creatorIds }
        },
        select: {
          followingId: true
        }
      })

      // Create lookup maps
      const votesMap = new Map(userVotes.map(v => [v.pollId, v.optionId]))
      const favoritesSet = new Set(userFavorites.map(f => f.pollId))
      const followingSet = new Set(userFollowing.map(f => f.followingId))

      // Add hasVoted, isFavorite and isFollowing to each poll
      return polls.map(poll => formatPoll(
        poll,
        votesMap.has(poll.id),
        votesMap.get(poll.id) || null,
        favoritesSet.has(poll.id),
        followingSet.has(poll.userId)
      ))
    }

    // Return polls without user-specific data
    return polls.map(poll => formatPoll(poll, false, null, false, false))
  }

  // Get single poll by ID
  async getPollById(pollId: string, userId?: string) {
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        options: {
          orderBy: { order: 'asc' }
        },
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
            level: true
          }
        },
        _count: {
          select: {
            votes: true,
            favorites: true
          }
        }
      }
    })

    if (!poll) {
      throw new Error('Poll not found')
    }

    // Check if user has voted, favorited, and follows the creator
    let hasVoted = false
    let votedOptionId: string | null = null
    let isFavorite = false
    let isFollowingCreator = false

    if (userId) {
      const userVote = await prisma.vote.findUnique({
        where: {
          pollId_userId: {
            pollId,
            userId
          }
        }
      })
      hasVoted = !!userVote
      votedOptionId = userVote?.optionId || null

      const favorite = await prisma.favorite.findUnique({
        where: {
          pollId_userId: {
            pollId,
            userId
          }
        }
      })
      isFavorite = !!favorite

      if (poll.userId !== userId) {
        const follow = await prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: userId,
              followingId: poll.userId
            }
          }
        })
        isFollowingCreator = !!follow
      }
    }

    return {
      id: poll.id,
      title: poll.title,
      category: poll.category,
      imageUrl: poll.imageUrl,
      isOfficial: poll.isOfficial,
      status: poll.status,
      endsAt: poll.endsAt,
      createdAt: poll.createdAt,
      creatorId: poll.userId,
      creator: {
        ...poll.user,
        isFollowing: isFollowingCreator
      },
      options: poll.options.map((opt: any) => ({
        id: opt.id,
        pollId: opt.pollId,
        text: opt.text,
        imageUrl: opt.imageUrl,
        voteCount: opt.votesCount,
        order: opt.order
      })),
      totalVotes: poll._count?.votes || 0,
      favoritesCount: poll._count?.favorites || 0,
      hasVoted,
      votedOptionId,
      isFavorite
    }
  }

  // Create new poll
  async createPoll(userId: string, data: CreatePollRequest) {
    const { title, category, imageUrl, options, endsAt } = data

    if (!title || !category || !options || options.length < 2) {
      throw new Error('Invalid poll data: title, category and at least 2 options required')
    }

    const poll = await prisma.poll.create({
      data: {
        title,
        category,
        imageUrl,
        endsAt: endsAt ? new Date(endsAt) : null,
        userId,
        options: {
          create: options.map((opt, index) => ({
            text: opt.text,
            imageUrl: opt.imageUrl,
            order: index
          }))
        }
      },
      include: {
        options: true,
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true
          }
        }
      }
    })

    // Award XP to creator
    await prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: 50 } }
    })

    return poll
  }

  // Get user's created polls
  async getUserPolls(userId: string) {
    return prisma.poll.findMany({
      where: { userId },
      include: {
        options: true,
        _count: {
          select: {
            votes: true,
            favorites: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  }

  // Delete poll (only by creator)
  async deletePoll(pollId: string, userId: string) {
    const poll = await prisma.poll.findUnique({
      where: { id: pollId }
    })

    if (!poll) {
      throw new Error('Poll not found')
    }

    if (poll.userId !== userId) {
      throw new Error('Unauthorized: You can only delete your own polls')
    }

    await prisma.poll.delete({
      where: { id: pollId }
    })

    return { success: true }
  }
}
