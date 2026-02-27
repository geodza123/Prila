import { api } from '@/lib/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export interface Prediction {
    id: string
    title: string
    imageUrl: string | null
    status: 'active' | 'resolved' | 'expired' | 'cancelled'
    deadline: string
    resolvedAt: string | null
    winnerOptionId: string | null
    totalPool: number
    createdAt: string
    userId: string
    user: { id: string; username: string | null; avatar: string | null }
    options: PredictionOption[]
    _count: { bets: number }
    userBet?: { optionId: string; amount: number } | null
}

export interface PredictionOption {
    id: string
    text: string
    order: number
    totalBets: number
    predictionId: string
}

export const predictionKeys = {
    all: ['predictions'] as const,
    list: (status?: string) => [...predictionKeys.all, 'list', status] as const,
    detail: (id: string) => [...predictionKeys.all, 'detail', id] as const,
}

export function usePredictions(status?: string) {
    return useQuery({
        queryKey: predictionKeys.list(status),
        queryFn: () => api.getPredictions(status),
    })
}

export function usePrediction(id: string) {
    return useQuery({
        queryKey: predictionKeys.detail(id),
        queryFn: () => api.getPrediction(id),
        enabled: !!id,
    })
}

export function useCreatePrediction() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (data: { title: string; options: string[]; deadline: string; imageUrl?: string }) =>
            api.createPrediction(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: predictionKeys.all })
        },
    })
}

export function usePlaceBet() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (data: { predictionId: string; optionId: string; amount: number }) =>
            api.placeBet(data.predictionId, data.optionId, data.amount),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: predictionKeys.all })
        },
    })
}

export function useResolvePrediction() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (data: { predictionId: string; winnerOptionId: string }) =>
            api.resolvePrediction(data.predictionId, data.winnerOptionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: predictionKeys.all })
        },
    })
}
