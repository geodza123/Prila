import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'

// Настройка обработки уведомлений (показывать даже когда приложение открыто)
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
})

/**
 * Хук регистрации push-уведомлений и deep-link навигации при нажатии на пуш.
 * Запрашивает разрешение, получает Expo Push Token и отправляет на бэкенд.
 * При нажатии на пуш — переходит к нужному экрану по data.type / data.conversationId / etc.
 */
export function usePushNotifications() {
    const { isAuthenticated } = useAuth()
    const router = useRouter()
    const tokenSent = useRef(false)

    // Регистрация push-токена
    useEffect(() => {
        if (!isAuthenticated || tokenSent.current) return

        async function registerForPush() {
            if (!Device.isDevice) return

            const { status: existingStatus } = await Notifications.getPermissionsAsync()
            let finalStatus = existingStatus

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync()
                finalStatus = status
            }

            if (finalStatus !== 'granted') return

            try {
                const tokenData = await Notifications.getExpoPushTokenAsync({
                    projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
                })
                const pushToken = tokenData.data

                await api.savePushToken(pushToken)
                tokenSent.current = true
            } catch (error) {
                // Тихо проглатываем — на симуляторе и в dev-сборке может не работать
            }

            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('default', {
                    name: 'default',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                })
            }
        }

        registerForPush()
    }, [isAuthenticated])

    // Deep-link: навигация при нажатии на push-уведомление
    useEffect(() => {
        if (!isAuthenticated) return

        const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
            const data = response.notification.request.content.data as Record<string, string> | undefined
            if (!data?.type) return

            switch (data.type) {
                case 'message':
                    if (data.conversationId) {
                        router.push(`/chat/${data.conversationId}`)
                    }
                    break
                case 'follower':
                    if (data.userId) {
                        router.push(`/user/${data.userId}`)
                    }
                    break
                case 'comment':
                case 'votes':
                    if (data.pollId) {
                        router.push(`/poll/${data.pollId}`)
                    }
                    break
            }
        })

        return () => subscription.remove()
    }, [isAuthenticated, router])
}
