import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Poll, PollFilters, VoteRequest } from '@/lib/apiTypes'

/**
 * Query keys for polls
 */
export const pollKeys = {
  all: ['polls'] as const,
  lists: () => [...pollKeys.all, 'list'] as const,
  list: (filters?: PollFilters) => [...pollKeys.lists(), filters] as const,
  details: () => [...pollKeys.all, 'detail'] as const,
  detail: (id: string) => [...pollKeys.details(), id] as const,
}

/**
 * Fetch list of polls with optional filters
 */
export function usePolls(filters?: PollFilters) {
  return useQuery({
    queryKey: pollKeys.list(filters),
    queryFn: () => api.getPolls(filters),
  })
}

/**
 * Fetch single poll by ID
 */
export function usePoll(id: string) {
  return useQuery({
    queryKey: pollKeys.detail(id),
    queryFn: () => api.getPoll(id),
    enabled: !!id,
  })
}

/**
 * Fetch user's created polls
 */
export function useMyPolls() {
  return useQuery({
    queryKey: ['polls', 'my'],
    queryFn: () => api.getMyPolls(),
  })
}

/**
 * Delete a poll
 */
export function useDeletePoll() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (pollId: string) => api.deletePoll(pollId),
    onSuccess: () => {
      // Invalidate my polls list
      queryClient.invalidateQueries({ queryKey: ['polls', 'my'] })
      // Invalidate all polls list
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
    },
  })
}

/**
 * Vote on a poll option
 */
export function useVote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: VoteRequest) => api.vote(data),
    onSuccess: (response, variables) => {
      // Invalidate poll lists to refresh vote counts
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
      // Update specific poll in cache
      queryClient.invalidateQueries({ queryKey: pollKeys.detail(variables.pollId) })
    },
  })
}

/**
 * Add poll to favorites
 */
export function useAddFavorite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (pollId: string) => api.addFavorite(pollId),
    onSuccess: () => {
      // Invalidate favorites list
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      // Invalidate polls to update favorite status
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
    },
  })
}

/**
 * Remove poll from favorites
 */
export function useRemoveFavorite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (pollId: string) => api.removeFavorite(pollId),
    onSuccess: () => {
      // Invalidate favorites list
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      // Invalidate polls to update favorite status
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
    },
  })
}

/**
 * Get user's favorites
 */
export function useFavorites() {
  return useQuery({
    queryKey: ['favorites'],
    queryFn: () => api.getFavorites(),
  })
}

/**
 * Check if poll is favorited
 */
export function useCheckFavorite(pollId: string) {
  return useQuery({
    queryKey: ['favorites', 'check', pollId],
    queryFn: () => api.checkFavorite(pollId),
    enabled: !!pollId,
  })
}
