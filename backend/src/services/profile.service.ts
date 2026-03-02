import { prisma } from '../lib/prisma'
import { UpdateProfileRequest } from '../types'
import { getLevelName, levelProgress, xpToNextLevel } from '../utils/xp'

export class ProfileService {
  // Get user profile
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        username: true,
        avatar: true,
        hideEmail: true,
        xp: true,
        level: true,
        gender: true,
        birthDate: true,
        allowMessages: true,
        createdAt: true,
        _count: {
          select: {
            polls: true,
            votes: true,
            favorites: true,
            followers: true,
            following: true
          }
        }
      }
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Calculate received votes (votes on user's polls)
    const receivedVotes = await prisma.vote.count({
      where: {
        poll: {
          userId
        }
      }
    })

    // Аналитика: распределение по категориям (для пирог-диаграммы)
    const categoryBreakdown = await prisma.poll.groupBy({
      by: ['category'],
      where: { userId },
      _count: true,
    })

    // Аналитика: активность за последние 7 дней (голоса отданные)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const recentVotes = await prisma.vote.findMany({
      where: { userId, createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    })

    // Группируем голоса по дням
    const weeklyActivity: Record<string, number> = {}
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const key = date.toISOString().split('T')[0]
      weeklyActivity[key] = 0
    }
    for (const vote of recentVotes) {
      const key = vote.createdAt.toISOString().split('T')[0]
      if (weeklyActivity[key] !== undefined) {
        weeklyActivity[key]++
      }
    }

    // Лучший опрос (по количеству голосов)
    const bestPoll = await prisma.poll.findFirst({
      where: { userId },
      orderBy: { options: { _count: 'desc' } },
      select: {
        id: true,
        title: true,
        _count: { select: { options: true } },
      },
    })

    // Количество голосов у лучшего опроса
    let bestPollVotes = 0
    if (bestPoll) {
      bestPollVotes = await prisma.vote.count({ where: { pollId: bestPoll.id } })
    }

    return {
      ...user,
      levelName: getLevelName(user.level),
      levelProgress: levelProgress(user.xp),
      xpToNext: xpToNextLevel(user.xp),
      stats: {
        pollsCreated: user._count.polls,
        votesGiven: user._count.votes,
        votesReceived: receivedVotes,
        favorites: user._count.favorites,
        followers: user._count.followers,
        following: user._count.following
      },
      analytics: {
        categoryBreakdown: categoryBreakdown.map(c => ({
          category: c.category,
          count: c._count,
        })),
        weeklyActivity: Object.entries(weeklyActivity).map(([date, count]) => ({
          date,
          count,
        })),
        bestPoll: bestPoll ? {
          id: bestPoll.id,
          title: bestPoll.title,
          votes: bestPollVotes,
        } : null,
      },
    }
  }

  // Update user profile
  async updateProfile(userId: string, data: UpdateProfileRequest) {
    const { username, avatar, hideEmail, gender, birthDate, allowMessages } = data

    // Check if username is taken
    if (username) {
      const existing = await prisma.user.findFirst({
        where: {
          username,
          id: { not: userId }
        }
      })

      if (existing) {
        throw new Error('Username already taken')
      }
    }

    // Валидация gender
    if (gender !== undefined && !['male', 'female', null].includes(gender)) {
      throw new Error('Invalid gender value')
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(username && { username }),
        ...(avatar && { avatar }),
        ...(hideEmail !== undefined && { hideEmail }),
        ...(gender !== undefined && { gender: gender || null }),
        ...(birthDate !== undefined && { birthDate: birthDate ? new Date(birthDate) : null }),
        ...(allowMessages !== undefined && { allowMessages })
      }
    })

    return user
  }

  // Get leaderboard
  async getLeaderboard(period: 'week' | 'month' | 'all' = 'all', limit: number = 50) {
    const dateFilter = this.getDateFilter(period)

    // Get top users by XP
    const users = await prisma.user.findMany({
      where: dateFilter ? {
        createdAt: {
          gte: dateFilter
        }
      } : undefined,
      select: {
        id: true,
        username: true,
        avatar: true,
        xp: true,
        level: true,
        _count: {
          select: {
            polls: true,
            votes: true
          }
        }
      },
      orderBy: {
        xp: 'desc'
      },
      take: limit
    })

    return users.map((user, index) => ({
      rank: index + 1,
      ...user,
      levelName: getLevelName(user.level),
    }))
  }

  // Get user's rank
  async getUserRank(userId: string, period: 'week' | 'month' | 'all' = 'all') {
    const dateFilter = this.getDateFilter(period)

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        avatar: true,
        xp: true,
        level: true
      }
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Count users with more XP
    const rank = await prisma.user.count({
      where: {
        xp: { gt: user.xp },
        ...(dateFilter && {
          createdAt: { gte: dateFilter }
        })
      }
    }) + 1

    return {
      rank,
      ...user
    }
  }

  // Helper: Get date filter based on period
  private getDateFilter(period: 'week' | 'month' | 'all'): Date | null {
    const now = new Date()

    switch (period) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      default:
        return null
    }
  }

  /**
   * Delete user account
   * Delegates to AuthService for actual deletion
   */
  async deleteAccount(userId: string): Promise<void> {
    const { AuthService } = await import('./auth.service')
    const authService = new AuthService()
    await authService.deleteAccount(userId)
  }
}
