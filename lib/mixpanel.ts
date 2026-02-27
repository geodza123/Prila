import { Platform } from 'react-native';

const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
const MIXPANEL_API_URL = 'https://api.mixpanel.com/track';

interface MixpanelEvent {
    event: string;
    properties: Record<string, any>;
}

class MixpanelLogger {
    private token: string | undefined;
    private distinctId: string = 'anonymous';

    constructor() {
        this.token = MIXPANEL_TOKEN;
        if (!this.token) {
            console.warn('Mixpanel token is missing. Analytics will not be sent.');
        }
    }

    /**
     * Установить ID пользователя (например, после логина)
     */
    identify(userId: string) {
        this.distinctId = userId;
    }

    /**
     * Сбросить ID пользователя (при логауте)
     */
    reset() {
        this.distinctId = 'anonymous';
    }

    /**
     * Отправить кастомное событие
     */
    async track(eventName: string, properties: Record<string, any> = {}) {
        if (!this.token) return;

        try {
            const payload: MixpanelEvent[] = [
                {
                    event: eventName,
                    properties: {
                        ...properties,
                        token: this.token,
                        distinct_id: this.distinctId,
                        time: Date.now(),
                        $os: Platform.OS,
                        $os_version: Platform.Version,
                        app_version: '1.0.0', // Можно тянуть из constants
                    },
                },
            ];

            // Для Mixpanel API данные должны быть x-www-form-urlencoded в поле data (base64)
            // или обычный POST с JSON
            const response = await fetch(MIXPANEL_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Accept: 'text/plain',
                },
                body: `data=${encodeURIComponent(JSON.stringify(payload))}`,
            });

            if (!response.ok) {
                console.warn('Mixpanel request failed', await response.text());
            }
        } catch (e) {
            console.warn('Mixpanel network error', e);
        }
    }

    /**
     * Записать ошибку / краш
     */
    trackError(error: Error, isFatal: boolean = false, context: Record<string, any> = {}) {
        this.track('App Error', {
            ...context,
            message: error.message,
            name: error.name,
            stack: error.stack,
            isFatal,
        });

        // Дублируем в консоль для удобства отладки
        console.error(`[Mixpanel ${isFatal ? 'FATAL ' : ''}Error]:`, error.message, error.stack);
    }
}

export const mixpanel = new MixpanelLogger();
