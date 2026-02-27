import { prisma } from '../lib/prisma'
import { notificationsService } from './notifications.service'

/**
 * Follows Service - handles user subscriptions
 */
export class FollowsService {
  /**
   * Follow a user
   */
  async follow(followerId: string, followingId: string) {
    // Can't follow yourself
    if (followerId === followingId) {
      throw new Error('Cannot follow yourself')
    }

    // Check if user exists
    const userToFollow = await prisma.user.findUnique({
      where: { id: followingId }
    })

    if (!userToFollow) {
      throw new Error('User not found')
    }

    // Check if already following
    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId
        }
      }
    })

    if (existing) {
      throw new Error('Already following this user')
    }

    // Create follow
    const follow = await prisma.follow.create({
      data: {
        followerId,
        followingId
      },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true
          }
        }
      }
    })

    // Push-уведомление автору о новом подписчике (fire-and-forget)
    const follower = await prisma.user.findUnique({
      where: { id: followerId },
      select: { username: true }
    })
    notificationsService.notifyNewFollower(
      followingId,
      follower?.username || 'Пользователь',
      followerId
    )

    return follow
  }

  /**
   * Unfollow a user
   */
  async unfollow(followerId: string, followingId: string) {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId
        }
      }
    })

    if (!follow) {
      throw new Error('Not following this user')
    }

    await prisma.follow.delete({
      where: { id: follow.id }
    })

    return { success: true }
  }

  /**
   * Check if user is following another user
   */
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId
        }
      }
    })

    return !!follow
  }

  /**
   * Get followers of a user
   */
  async getFollowers(userId: string, limit = 50, offset = 0) {
    const [followers, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followingId: userId },
        include: {
          follower: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar: true,
              level: true,
              xp: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.follow.count({
        where: { followingId: userId }
      })
    ])

    return {
      followers: followers.map(f => f.follower),
      total
    }
  }

  /**
   * Get users that a user is following
   */
  async getFollowing(userId: string, limit = 50, offset = 0) {
    const [following, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followerId: userId },
        include: {
          following: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar: true,
              level: true,
              xp: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.follow.count({
        where: { followerId: userId }
      })
    ])

    return {
      following: following.map(f => f.following),
      total
    }
  }

  /**
   * Get follow counts for a user
   */
  async getFollowCounts(userId: string) {
    const [followersCount, followingCount] = await Promise.all([
      prisma.follow.count({ where: { followingId: userId } }),
      prisma.follow.count({ where: { followerId: userId } })
    ])

    return {
      followers: followersCount,
      following: followingCount
    }
  }

  /**
   * Get user profile with follow info
   */
  async getUserProfile(userId: string, currentUserId?: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        level: true,
        xp: true,
        createdAt: true,
        gender: true,
        birthDate: true,
        allowMessages: true,
        _count: {
          select: {
            polls: true,
            votes: true,
            followers: true,
            following: true
          }
        }
      }
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Check if current user is following this user
    let isFollowing = false
    if (currentUserId && currentUserId !== userId) {
      isFollowing = await this.isFollowing(currentUserId, userId)
    }

    // Get total votes received on user's polls
    const votesReceived = await prisma.vote.count({
      where: {
        poll: {
          userId: userId
        }
      }
    })

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      level: user.level,
      xp: user.xp,
      createdAt: user.createdAt,
      gender: (user as any).gender,
      birthDate: (user as any).birthDate,
      allowMessages: (user as any).allowMessages,
      stats: {
        polls: user._count.polls,
        votesGiven: user._count.votes,
        votesReceived,
        followers: user._count.followers,
        following: user._count.following
      },
      isFollowing
    }
  }

  /**
   * Get IDs of users that current user is following
   */
  async getFollowingIds(userId: string): Promise<string[]> {
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true }
    })

    return following.map(f => f.followingId)
  }
}
