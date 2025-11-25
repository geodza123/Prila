import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Данные считаются свежими 30 секунд
      staleTime: 30 * 1000,
      // Кэш хранится 5 минут
      gcTime: 5 * 60 * 1000,
      // Повторные попытки при ошибке
      retry: 2,
      // Не рефетчить при фокусе на мобильном
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Повторные попытки для мутаций
      retry: 1,
    },
  },
})
