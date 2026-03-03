import { prisma } from '../lib/prisma'
import { CreatePollRequest } from '../types'
import { addXp, deductXp } from '../utils/xp'

export class PollsService {
  // Get polls with filters
  async getPolls(filters: {
    category?: string
    sort?: 'new' | 'popular' | 'trending'
    status?: 'active' | 'completed'
    isOfficial?: boolean
    type?: 'poll' | 'quiz'
    categories?: string[]  // для объединённых фильтров (knowledge = didyouknow + riddle)
    communityId?: string
    limit?: number
    offset?: number
    userId?: string
    followingOnly?: boolean
  }) {
    const {
      category,
      sort = 'new',
      status,
      isOfficial,
      type,
      categories,
      communityId,
      limit = 20,
      offset = 0,
      userId,
      followingOnly = false
    } = filters

    // Контент подписок: показывать только опросы, созданные ПОСЛЕ момента подписки
    let followingFilter: any = undefined
    if (followingOnly && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true, createdAt: true }
      })
      if (following.length === 0) {
        // Нет подписок — возвращаем пустой результат
        followingFilter = { userId: { in: ['__none__'] } }
      } else {
        // Для каждого подписчика: его опросы, созданные после даты подписки
        followingFilter = {
          OR: following.map(f => ({
            userId: f.followingId,
            createdAt: { gte: f.createdAt }
          }))
        }
      }
    }

    const polls = await prisma.poll.findMany({
      where: {
        isHidden: false,
        ...(category && !categories && { category }),
        // Множественные категории (knowledge tab = didyouknow + riddle)
        ...(categories && categories.length > 0 && { category: { in: categories } }),
        // Факты и загадки скрыты из общей ленты
        ...(!category && !categories && { category: { notIn: ['didyouknow', 'riddle'] } }),
        ...(status && { status }),
        ...(isOfficial !== undefined && { isOfficial }),
        ...(type && { type }),
        // Если communityId задан — показывать только опросы этого сообщества
        // Если не задан — скрывать опросы сообществ из общей ленты
        communityId: communityId || null,
        ...(followingOnly && followingFilter),
        ...(userId && {
          hiddenBy: { none: { userId } }
        })
      },
      include: {
        options: {
          orderBy: { order: 'asc' }
        },
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            hideEmail: true
          }
        },
        _count: {
          select: {
            votes: true,
            favorites: true,
            comments: true
          }
        }
      },
      orderBy: sort === 'popular'
        ? { votes: { _count: 'desc' } }
        : { createdAt: 'desc' },
      // Берём больше для пост-сортировки (буст + персонализация)
      take: sort === 'new' ? Math.max(limit * 3, 60) : limit,
      skip: offset
    })

    /**
     * Умная сортировка ленты (только для sort === 'new'):
     * 1) Буст опросов < 24ч с < 5 голосами
     * 2) Персонализация по категориям на основе истории голосований
     */
    let sortedPolls = polls
    if (sort === 'new') {
      const now = Date.now()
      const BOOST_WINDOW_MS = 24 * 60 * 60 * 1000
      const LOW_VOTE_THRESHOLD = 5
      const DISCOVERY_RATIO = 0.2

      // Получаем веса категорий юзера
      let categoryWeights: Map<string, number> = new Map()
      if (userId) {
        categoryWeights = await this.getUserCategoryWeights(userId)
      }
      const hasPreferences = categoryWeights.size > 0

      // Считаем score для каждого опроса
      const scored = polls.map((poll, index) => {
        let score = 0
        const ageMs = now - new Date(poll.createdAt).getTime()
        const voteCount = poll._count?.votes || 0

        // Базовый score: свежие выше (обратный порядок от индекса)
        score += (polls.length - index) / polls.length * 30

        // Буст для новых с малым числом голосов
        if (ageMs < BOOST_WINDOW_MS && voteCount < LOW_VOTE_THRESHOLD && offset === 0) {
          const freshness = 1 - (ageMs / BOOST_WINDOW_MS)
          score += freshness * 40
        }

        // Персонализация по категории
        if (hasPreferences && poll.category) {
          const weight = categoryWeights.get(poll.category) || 0
          score += weight * 30
        }

        return { poll, score }
      })

      // Сортируем по score, но оставляем 20% для discovery
      scored.sort((a, b) => b.score - a.score)

      if (hasPreferences) {
        const discoveryCount = Math.max(Math.floor(limit * DISCOVERY_RATIO), 2)
        const personalizedCount = limit - discoveryCount

        const personalized = scored.slice(0, personalizedCount)

        // Discovery: опросы из категорий с низким весом (или без веса)
        const discoveryPool = scored
          .slice(personalizedCount)
          .filter(s => {
            const weight = categoryWeights.get(s.poll.category) || 0
            return weight < 0.1
          })

        // Вставляем discovery-опросы через равные промежутки
        sortedPolls = personalized.map(s => s.poll)
        const step = Math.max(Math.floor(personalizedCount / (discoveryCount + 1)), 2)
        let inserted = 0
        for (let i = 0; i < discoveryPool.length && inserted < discoveryCount; i++) {
          const pos = Math.min(step * (inserted + 1) + inserted, sortedPolls.length)
          sortedPolls.splice(pos, 0, discoveryPool[i].poll)
          inserted++
        }

        sortedPolls = sortedPolls.slice(0, limit)
      } else {
        sortedPolls = scored.slice(0, limit).map(s => s.poll)
      }
    } else {
      sortedPolls = polls.slice(0, limit)
    }

    // Helper to format poll for API response
    const formatPoll = (poll: any, hasVoted: boolean, votedOptionId: string | null, votedAt: string | null, isFavorite: boolean, isFollowingCreator: boolean) => ({
      id: poll.id,
      title: poll.title,
      category: poll.category,
      imageUrl: poll.imageUrl,
      carouselImages: poll.carouselImages || [],
      isOfficial: poll.isOfficial,
      status: poll.status,
      endsAt: poll.endsAt,
      createdAt: poll.createdAt,
      creatorId: poll.userId,
      correctOptionId: poll.correctOptionId || null,
      type: poll.type || 'poll',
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
      commentsCount: poll._count?.comments || 0,
      hasVoted,
      votedOptionId,
      votedAt,
      isFavorite,
      // Для квизов объяснение — часть опыта (не секрет), отдаём всегда
      explanation: (poll.type === 'quiz' || hasVoted) ? (poll.explanation || null) : null,
    })

    // If user is authenticated, get their votes, favorites and following for these polls
    if (userId && sortedPolls.length > 0) {
      const pollIds = sortedPolls.map(p => p.id)
      const creatorIds = [...new Set(sortedPolls.map(p => p.userId))]

      // Get user's votes for these polls
      const userVotes = await prisma.vote.findMany({
        where: {
          userId,
          pollId: { in: pollIds }
        },
        select: {
          pollId: true,
          optionId: true,
          createdAt: true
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
      const votesMap = new Map(userVotes.map(v => [v.pollId, { optionId: v.optionId, createdAt: v.createdAt }]))
      const favoritesSet = new Set(userFavorites.map(f => f.pollId))
      const followingSet = new Set(userFollowing.map(f => f.followingId))

      // Add hasVoted, isFavorite and isFollowing to each poll
      return sortedPolls.map(poll => {
        const voteData = votesMap.get(poll.id)
        return formatPoll(
          poll,
          !!voteData,
          voteData?.optionId || null,
          voteData?.createdAt?.toISOString() || null,
          favoritesSet.has(poll.id),
          followingSet.has(poll.userId)
        )
      })
    }

    return sortedPolls.map(poll => formatPoll(poll, false, null, null, false, false))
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
            hideEmail: true,
            level: true
          }
        },
        _count: {
          select: {
            votes: true,
            favorites: true,
            comments: true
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
    let votedAt: string | null = null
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
      votedAt = userVote?.createdAt?.toISOString() || null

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
      carouselImages: poll.carouselImages || [],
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
      votedAt,
      isFavorite
    }
  }

  // Create new poll
  async createPoll(userId: string, data: CreatePollRequest) {
    const { title, category, imageUrl, options, endsAt, correctOptionIndex, communityId, carouselImages } = data

    if (!title || !category || !options || options.length < 2) {
      throw new Error('Invalid poll data: title, category and at least 2 options required')
    }

    // Проверка: создатель должен быть участником сообщества
    if (communityId) {
      const membership = await prisma.communityMember.findUnique({
        where: { userId_communityId: { userId, communityId } }
      })
      if (!membership) {
        throw new Error('Вы не состоите в этом сообществе')
      }
    }

    const poll = await prisma.poll.create({
      data: {
        title,
        category,
        imageUrl,
        carouselImages: carouselImages || [],
        communityId: communityId || null,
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
        options: { orderBy: { order: 'asc' } },
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            hideEmail: true
          }
        }
      }
    })

    // Если автор указал правильный ответ — записываем ID опции
    if (correctOptionIndex !== undefined && correctOptionIndex >= 0 && correctOptionIndex < poll.options.length) {
      const correctOption = poll.options[correctOptionIndex]
      await prisma.poll.update({
        where: { id: poll.id },
        data: { correctOptionId: correctOption.id, type: 'quiz' }
      })
        ; (poll as any).correctOptionId = correctOption.id
        ; (poll as any).type = 'quiz'
    }

    // XP: +50 за обычный опрос, -20 за опрос в сообществе (тратим)
    if (communityId) {
      await deductXp(prisma, userId, 20)
    } else {
      await addXp(prisma, userId, 50)
    }

    return poll
  }

  // Get user's created polls
  async getUserPolls(userId: string) {
    return prisma.poll.findMany({
      where: { userId, isHidden: false },
      include: {
        options: true,
        _count: {
          select: {
            votes: true,
            favorites: true,
            comments: true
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

  // Скрыть опрос для пользователя («Не интересно»)
  async hidePoll(userId: string, pollId: string) {
    await prisma.hiddenPoll.upsert({
      where: { userId_pollId: { userId, pollId } },
      create: { userId, pollId },
      update: {}
    })
    return { success: true }
  }
  /**
   * Считает «профиль интересов» юзера по истории голосований.
   * Возвращает Map: категория → вес (0..1).
   * Свежие голоса весят больше (time decay).
   */
  private async getUserCategoryWeights(userId: string): Promise<Map<string, number>> {
    const votes = await prisma.vote.findMany({
      where: { userId },
      select: {
        createdAt: true,
        poll: { select: { category: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    if (votes.length === 0) return new Map()

    const now = Date.now()
    const DECAY_DAYS = 30
    const categoryScores = new Map<string, number>()

    for (const vote of votes) {
      const cat = vote.poll.category
      if (!cat) continue

      // Time decay: свежие голоса весят больше
      const ageDays = (now - new Date(vote.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      const decayWeight = Math.max(0.1, 1 - ageDays / DECAY_DAYS)

      categoryScores.set(cat, (categoryScores.get(cat) || 0) + decayWeight)
    }

    // Нормализуем: макс вес = 1.0
    const maxScore = Math.max(...categoryScores.values())
    if (maxScore > 0) {
      for (const [cat, score] of categoryScores) {
        categoryScores.set(cat, score / maxScore)
      }
    }

    return categoryScores
  }
}
