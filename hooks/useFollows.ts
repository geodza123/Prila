import { api } from '@/lib/api'
import { mixpanel } from '@/lib/mixpanel'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { pollKeys } from './usePolls'
import { userKeys } from './useUsers'

/**
 * Query keys for follows
 */
export const followKeys = {
  all: ['follows'] as const,
  myFollowers: () => [...followKeys.all, 'my', 'followers'] as const,
  myFollowing: () => [...followKeys.all, 'my', 'following'] as const,
  userFollowers: (userId: string) => [...followKeys.all, userId, 'followers'] as const,
  userFollowing: (userId: string) => [...followKeys.all, userId, 'following'] as const,
  check: (userId: string) => [...followKeys.all, 'check', userId] as const,
}

/**
 * Follow a user
 */
export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => api.followUser(userId),
    onSuccess: (_, userId) => {
      // Track analytics
      mixpanel.track('Follow User', { followedUserId: userId })

      // Invalidate polls to update isFollowing status
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
      // Invalidate user profile to update isFollowing and stats
      queryClient.invalidateQueries({ queryKey: userKeys.profile(userId) })
      // Invalidate following lists
      queryClient.invalidateQueries({ queryKey: followKeys.all })
    },
  })
}

/**
 * Unfollow a user
 */
export function useUnfollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => api.unfollowUser(userId),
    onSuccess: (_, userId) => {
      // Invalidate polls to update isFollowing status
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
      // Invalidate user profile to update isFollowing and stats
      queryClient.invalidateQueries({ queryKey: userKeys.profile(userId) })
      // Invalidate following lists
      queryClient.invalidateQueries({ queryKey: followKeys.all })
    },
  })
}

/**
 * Check if following a user
 */
export function useCheckFollowing(userId: string) {
  return useQuery({
    queryKey: followKeys.check(userId),
    queryFn: () => api.checkFollowing(userId),
    enabled: !!userId,
  })
}

/**
 * Get current user's followers
 */
export function useMyFollowers() {
  return useQuery({
    queryKey: followKeys.myFollowers(),
    queryFn: () => api.getMyFollowers(),
  })
}

/**
 * Get current user's following
 */
export function useMyFollowing() {
  return useQuery({
    queryKey: followKeys.myFollowing(),
    queryFn: () => api.getMyFollowing(),
  })
}

/**
 * Get user's followers
 */
export function useUserFollowers(userId: string) {
  return useQuery({
    queryKey: followKeys.userFollowers(userId),
    queryFn: () => api.getUserFollowers(userId),
    enabled: !!userId,
  })
}

/**
 * Get user's following
 */
export function useUserFollowing(userId: string) {
  return useQuery({
    queryKey: followKeys.userFollowing(userId),
    queryFn: () => api.getUserFollowing(userId),
    enabled: !!userId,
  })
}
