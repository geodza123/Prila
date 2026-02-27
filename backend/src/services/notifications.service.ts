import { prisma } from '../lib/prisma'

interface ExpoPushMessage {
    to: string
    title: string
    body: string
    data?: Record<string, unknown>
    sound?: 'default' | null
    badge?: number
}

export class NotificationsService {
    private readonly EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send'

    /**
     * Сохранить/обновить push-токен пользователя
     */
    async savePushToken(userId: string, pushToken: string) {
        await prisma.user.update({
            where: { id: userId },
            data: { pushToken }
        })
    }

    /**
     * Удалить push-токен (при логауте)
     */
    async removePushToken(userId: string) {
        await prisma.user.update({
            where: { id: userId },
            data: { pushToken: null }
        })
    }

    /**
     * Отправить пуш конкретному юзеру (если у него есть токен и пуши включены)
     */
    private async sendToUser(userId: string, title: string, body: string, data?: Record<string, unknown>) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { pushToken: true, pushEnabled: true }
        })

        if (!user?.pushToken || !user.pushEnabled) return

        await this.sendPush({
            to: user.pushToken,
            title,
            body,
            data,
            sound: 'default'
        })
    }

    /**
     * Низкоуровневая отправка через Expo Push API
     */
    private async sendPush(message: ExpoPushMessage) {
        try {
            // Expo Push Token должен начинаться с ExponentPushToken
            if (!message.to.startsWith('ExponentPushToken')) return

            const response = await fetch(this.EXPO_PUSH_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(message)
            })

            if (!response.ok) {
                console.error('[Push] Failed:', response.status, await response.text())
            }
        } catch (error) {
            console.error('[Push] Error:', error)
        }
    }

    // === Триггеры уведомлений ===

    /**
     * Новое личное сообщение
     */
    async notifyNewMessage(recipientId: string, senderName: string, messagePreview: string, conversationId: string) {
        const preview = messagePreview.length > 50
            ? messagePreview.slice(0, 50) + '...'
            : messagePreview

        await this.sendToUser(
            recipientId,
            senderName,
            preview,
            { type: 'message', conversationId }
        )
    }

    /**
     * Новый подписчик
     */
    async notifyNewFollower(targetUserId: string, followerName: string, followerId: string) {
        await this.sendToUser(
            targetUserId,
            'Новый подписчик',
            `${followerName} подписался на вас`,
            { type: 'follower', userId: followerId }
        )
    }

    /**
     * Новый комментарий к опросу
     */
    async notifyNewComment(pollAuthorId: string, commenterName: string, pollTitle: string, pollId: string) {
        const title = pollTitle.length > 30
            ? pollTitle.slice(0, 30) + '...'
            : pollTitle

        await this.sendToUser(
            pollAuthorId,
            'Новый комментарий',
            `${commenterName}: к опросу «${title}»`,
            { type: 'comment', pollId }
        )
    }

    /**
     * Голос в опросе (батчевый — отправляется не каждый раз)
     */
    async notifyPollVotes(pollAuthorId: string, pollTitle: string, voteCount: number, pollId: string) {
        const title = pollTitle.length > 30
            ? pollTitle.slice(0, 30) + '...'
            : pollTitle

        await this.sendToUser(
            pollAuthorId,
            `+${voteCount} голосов`,
            `В опросе «${title}»`,
            { type: 'votes', pollId }
        )
    }
}

export const notificationsService = new NotificationsService()
