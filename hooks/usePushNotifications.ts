import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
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
 * Хук регистрации push-уведомлений.
 * Запрашивает разрешение, получает Expo Push Token и отправляет на бэкенд.
 * На симуляторе тихо пропускает (без ошибок).
 */
export function usePushNotifications() {
    const { isAuthenticated } = useAuth()
    const tokenSent = useRef(false)

    useEffect(() => {
        if (!isAuthenticated || tokenSent.current) return

        async function registerForPush() {
            // Пуши работают только на реальных устройствах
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

            // Android: настроить канал уведомлений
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
}
