import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { UpdateProfileRequest } from '@/lib/apiTypes'

/**
 * Query keys for profile
 */
export const profileKeys = {
  all: ['profile'] as const,
  detail: () => [...profileKeys.all, 'detail'] as const,
  leaderboard: () => [...profileKeys.all, 'leaderboard'] as const,
  rank: () => [...profileKeys.all, 'rank'] as const,
}

/**
 * Fetch user profile with stats
 */
export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: () => api.getProfile(),
  })
}

/**
 * Update user profile
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => api.updateProfile(data),
    onSuccess: () => {
      // Invalidate profile data
      queryClient.invalidateQueries({ queryKey: profileKeys.detail() })
      // Invalidate leaderboard as well
      queryClient.invalidateQueries({ queryKey: profileKeys.leaderboard() })
    },
  })
}

/**
 * Fetch leaderboard
 */
export function useLeaderboard() {
  return useQuery({
    queryKey: profileKeys.leaderboard(),
    queryFn: () => api.getLeaderboard(),
  })
}

/**
 * Fetch user's rank
 */
export function useUserRank() {
  return useQuery({
    queryKey: profileKeys.rank(),
    queryFn: () => api.getRank(),
  })
}
