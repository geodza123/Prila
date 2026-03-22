import { api } from '@/lib/api'
import { Poll, PollFilters, VoteRequest } from '@/lib/apiTypes'
import { mixpanel } from '@/lib/mixpanel'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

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
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pollKeys.lists() })

      // Optimistically update the poll in cache
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) => {
          if (poll.id !== variables.pollId) return poll
          return {
            ...poll,
            hasVoted: true,
            votedOptionId: variables.optionId,
            votedAt: new Date().toISOString(),
            totalVotes: poll.totalVotes + 1,
            options: poll.options.map((opt) =>
              opt.id === variables.optionId
                ? { ...opt, voteCount: opt.voteCount + 1 }
                : opt
            ),
          }
        })
      })
    },
    onSuccess: (response, variables) => {
      // Track analytics
      mixpanel.track('Vote Cast', { pollId: variables.pollId, optionId: variables.optionId })

      // Only update specific poll detail, not the whole list
      queryClient.invalidateQueries({ queryKey: pollKeys.detail(variables.pollId) })

      // Update the poll in the lists cache with correctOptionId
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) => {
          if (poll.id !== variables.pollId) return poll
          return {
            ...poll,
            isCorrect: response.isCorrect,
            correctOptionId: response.correctOptionId,
          }
        })
      })
    },
    onError: (_, variables) => {
      // Revert on error - refetch the list
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
    },
  })
}

/**
 * Change vote within 5-minute window
 */
export function useChangeVote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { pollId: string; optionId: string }) =>
      api.changeVote(data.pollId, data.optionId),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: pollKeys.lists() })

      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) => {
          if (poll.id !== variables.pollId) return poll
          const oldOptionId = poll.votedOptionId
          return {
            ...poll,
            votedOptionId: variables.optionId,
            options: poll.options.map((opt) => {
              if (opt.id === oldOptionId) return { ...opt, voteCount: Math.max(0, opt.voteCount - 1) }
              if (opt.id === variables.optionId) return { ...opt, voteCount: opt.voteCount + 1 }
              return opt
            }),
          }
        })
      })
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: pollKeys.detail(variables.pollId) })

      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) => {
          if (poll.id !== variables.pollId) return poll
          return {
            ...poll,
            isCorrect: response.isCorrect,
            correctOptionId: response.correctOptionId,
          }
        })
      })
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() })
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
    onMutate: async (pollId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pollKeys.lists() })

      // Optimistically update polls in cache
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) =>
          poll.id === pollId ? { ...poll, isFavorite: true } : poll
        )
      })
    },
    onSuccess: () => {
      // Only invalidate favorites list, not main polls list
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
    onError: (_, pollId) => {
      // Revert on error
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) =>
          poll.id === pollId ? { ...poll, isFavorite: false } : poll
        )
      })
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
    onMutate: async (pollId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pollKeys.lists() })

      // Optimistically update polls in cache
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) =>
          poll.id === pollId ? { ...poll, isFavorite: false } : poll
        )
      })
    },
    onSuccess: () => {
      // Only invalidate favorites list, not main polls list
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
    onError: (_, pollId) => {
      // Revert on error
      queryClient.setQueriesData<Poll[]>({ queryKey: pollKeys.lists() }, (oldData) => {
        if (!oldData) return oldData
        return oldData.map((poll) =>
          poll.id === pollId ? { ...poll, isFavorite: true } : poll
        )
      })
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
