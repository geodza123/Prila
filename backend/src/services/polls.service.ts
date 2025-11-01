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
  }) {
    const {
      category,
      sort = 'new',
      status,
      isOfficial,
      limit = 20,
      offset = 0
    } = filters

    const polls = await prisma.poll.findMany({
      where: {
        ...(category && { category }),
        ...(status && { status }),
        ...(isOfficial !== undefined && { isOfficial })
      },
      include: {
        options: {
          orderBy: { order: 'asc' }
        },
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
      },
      orderBy: sort === 'popular'
        ? { votes: { _count: 'desc' } }
        : { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    return polls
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

    // Check if user has voted
    let userVote = null
    if (userId) {
      userVote = await prisma.vote.findUnique({
        where: {
          pollId_userId: {
            pollId,
            userId
          }
        }
      })
    }

    return {
      ...poll,
      hasVoted: !!userVote,
      userVotedOptionId: userVote?.optionId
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
