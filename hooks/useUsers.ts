import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

/**
 * Query keys for users
 */
export const userKeys = {
  all: ['users'] as const,
  profile: (userId: string) => [...userKeys.all, userId] as const,
  polls: (userId: string) => [...userKeys.all, userId, 'polls'] as const,
}

/**
 * Get user profile
 */
export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: userKeys.profile(userId),
    queryFn: () => api.getUserProfile(userId),
    enabled: !!userId,
  })
}

/**
 * Get user polls
 */
export function useUserPolls(userId: string) {
  return useQuery({
    queryKey: userKeys.polls(userId),
    queryFn: () => api.getUserPolls(userId),
    enabled: !!userId,
  })
}
