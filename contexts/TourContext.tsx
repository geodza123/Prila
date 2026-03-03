import AsyncStorage from '@react-native-async-storage/async-storage'
import { useRouter } from 'expo-router'
import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react'

export interface TourStep {
    tab?: string
    feedTab?: 'poll' | 'knowledge' | 'predictions' | 'following'
    title: string
    description: string
    position: 'top' | 'middle' | 'bottom'
    hint?: string
    /**
     * Имя зарегистрированного элемента в TourMeasurementsContext.
     * TourOverlay вызовет measure(targetElement) и разместит spotlight точно над ним.
     */
    targetElement?: string
    /**
     * Фиксированные координаты (fallback для элементов без ref).
     * x/y — доли экрана [0..1], r — радиус в пикселях.
     */
    pointer?: { x: number; y: number; r: number }
}

export const TOUR_STEPS: TourStep[] = [
    // 1 — Приветствие
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '👋 Добро пожаловать!',
        description: 'PhotoVote — лента голосований. Голосуй, создавай опросы, делай ставки и зарабатывай XP.',
        position: 'middle',
    },

    // 2 — Вкладки ленты
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '📑 Вкладки ленты',
        description: 'Вверху 4 раздела:\n• Опросы — обычная лента\n• Знания — официальные квизы\n• Пари — ставки на события\n• Подписки — только твои авторы',
        position: 'bottom',
        hint: '☝️ Четыре вкладки выше',
        // Верхние вкладки — фиксированная позиция, ref ненужен
        pointer: { x: 0.48, y: 0.09, r: 160 },
    },

    // 3 — Голосование
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '🗳️ Голосование',
        description: 'Нажми на любой вариант ответа в карточке — увидишь результаты и получишь +10 XP.',
        position: 'bottom',
        hint: '☝️ Варианты ответов выше',
        pointer: { x: 0.50, y: 0.41, r: 110 },
    },

    // 4 — Изменить голос (без spotlight — таймер виден только после голосования)
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '🔄 Изменить голос',
        description: 'После голосования 5 минут можно передумать: появится кнопка «Изменить голос» прямо под результатами. Нажми — снова выбери вариант.',
        position: 'bottom',
    },

    // 5 — Комментарии
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '💬 Комментарии',
        description: 'Нажми «Комментировать» под карточкой — пиши мнение, отвечай другим.',
        position: 'top',
        hint: '☝️ Кнопка «Комментировать»',
        targetElement: 'comment',
    },

    // 6 — Подписаться
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '👤 Подписаться',
        description: 'Нажми «Подписаться» под карточкой — опросы этого автора появятся в твоей вкладке «Подписки».',
        position: 'top',
        hint: '☝️ Кнопка «Подписаться»',
        targetElement: 'subscribe',
    },

    // 7 — Избранное ❤️
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '❤️ Избранное',
        description: 'Сердечко сохраняет опрос. Найти все сохранённые — в Профиле → Избранное.',
        position: 'top',
        hint: '☝️ Иконка ❤️',
        targetElement: 'heart',
    },

    // 8 — Поделиться
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '📤 Поделиться',
        description: 'Стрелка ↑ отправляет ссылку другу через WhatsApp, Telegram или любой мессенджер.',
        position: 'top',
        hint: '☝️ Иконка ↑',
        targetElement: 'share',
    },

    // 9 — Скрыть / Пожаловаться
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '⋯ Скрыть / Пожаловаться',
        description: 'Три точки «...» открывают меню: скрыть опрос из ленты или пожаловаться модераторам.',
        position: 'top',
        hint: '☝️ Иконка •••',
        targetElement: 'menu',
    },

    // 10 — Типы опросов
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '📋 Типы опросов',
        description: '4 формата:\n• Выбор из вариантов\n• 📸 Фотогалерея — голосуй за фото\n• 📊 Шкала-слайдер (1—100)\n• 🧠 Викторина — угадай ответ (+25 XP)',
        position: 'middle',
    },

    // 11 — Знания
    {
        tab: '/(tabs)',
        feedTab: 'knowledge',
        title: '🧠 Знания',
        description: 'Официальные FactCheck-квизы. Правда или миф? За правильный ответ +25 XP.',
        position: 'bottom',
        hint: '☝️ Вкладка «Знания»',
        pointer: { x: 0.34, y: 0.09, r: 44 },
    },

    // 12 — Пари
    {
        tab: '/(tabs)',
        feedTab: 'predictions',
        title: '🎯 Пари',
        description: 'Ставки своими XP на реальные события. Угадал — получаешь XP с прибылью. Не угадал — теряешь ставку.',
        position: 'bottom',
        hint: '☝️ Вкладка «Пари»',
        pointer: { x: 0.53, y: 0.09, r: 36 },
    },

    // 13 — Создать (кнопка + в таб-баре)
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '✨ Создать опрос',
        description: 'Нажми «Создать» в нижнем меню — создай опрос с фото, вариантами или шкалой. Чем больше голосов — тем больше XP.',
        position: 'top',
        hint: '☝️ Кнопка «Создать» внизу',
        targetElement: 'tab_create',
    },

    // 14 — Форматы создания
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '🎨 4 формата',
        description: 'При создании выбери:\n• Классический — текстовые варианты\n• Фото-опрос — несколько фото\n• Шкала — слайдер 1–100\n• Викторина — один правильный ответ',
        position: 'middle',
    },

    // 15 — Мои опросы
    {
        tab: '/(tabs)/my-polls',
        title: '📊 Мои опросы',
        description: 'Все твои созданные опросы. Статистика в реальном времени: сколько проголосовало, какой вариант лидирует.',
        position: 'top',
        hint: '☝️ Вкладка «Опросы»',
        targetElement: 'tab_my-polls',
    },

    // 16 — Сообщения
    {
        tab: '/(tabs)/messages',
        title: '💬 Сообщения',
        description: 'Личная переписка с авторами. Нажми на аватар в ленте — начни диалог.',
        position: 'top',
        hint: '☝️ Вкладка «Чаты»',
        targetElement: 'tab_messages',
    },

    // 17 — Профиль и XP
    {
        tab: '/(tabs)/profile',
        title: '🏆 Профиль и XP',
        description: 'Твой уровень, прогресс XP и статистика. 10 уровней: от Новичка до Гуру. Соревнуйся в лидерборде!',
        position: 'top',
        hint: '☝️ Вкладка «Профиль»',
        targetElement: 'tab_profile',
    },

    // 18 — Настройки
    {
        tab: '/(tabs)/profile',
        title: '⚙️ Настройки',
        description: 'Пункт «Настройки» в меню профиля. Смени фото, никнейм, включи анонимный режим.',
        position: 'bottom',
        hint: '☝️ Пункт «Настройки» в профиле',
        targetElement: 'settings_menu_item',
    },

    // 19 — Финал
    {
        tab: '/(tabs)',
        feedTab: 'poll',
        title: '🚀 Всё готово!',
        description: 'Ты прошёл полный тур! Голосуй, создавай опросы, делай ставки в Пари, общайся — добро пожаловать в PhotoVote 🎉',
        position: 'middle',
    },
]

const TOUR_STORAGE_KEY = '@photowite_tour_seen'

interface TourContextType {
    isTourActive: boolean
    currentStep: number
    totalSteps: number
    currentStepData: TourStep
    activeFeedTab: TourStep['feedTab']
    startTour: () => void
    nextStep: () => void
    prevStep: () => void
    endTour: () => void
}

const TourContext = createContext<TourContextType | undefined>(undefined)

export function TourProvider({ children }: { children: ReactNode }) {
    const router = useRouter()
    const [isTourActive, setIsTourActive] = useState(false)
    const [currentStep, setCurrentStep] = useState(0)
    const [activeFeedTab, setActiveFeedTab] = useState<TourStep['feedTab']>('poll')

    const applyStep = useCallback((index: number) => {
        const step = TOUR_STEPS[index]
        if (step.tab) router.replace(step.tab as any)
        if (step.feedTab !== undefined) setActiveFeedTab(step.feedTab)
        setCurrentStep(index)
    }, [router])

    const startTour = useCallback(() => {
        setIsTourActive(true)
        applyStep(0)
    }, [applyStep])

    const nextStep = useCallback(() => {
        const next = currentStep + 1
        if (next >= TOUR_STEPS.length) {
            setIsTourActive(false)
            AsyncStorage.setItem(TOUR_STORAGE_KEY, 'true')
            return
        }
        applyStep(next)
    }, [currentStep, applyStep])

    const prevStep = useCallback(() => {
        const prev = currentStep - 1
        if (prev < 0) return
        applyStep(prev)
    }, [currentStep, applyStep])

    const endTour = useCallback(() => {
        setIsTourActive(false)
        AsyncStorage.setItem(TOUR_STORAGE_KEY, 'true')
        router.replace('/(tabs)')
    }, [router])

    return (
        <TourContext.Provider value={{
            isTourActive, currentStep, totalSteps: TOUR_STEPS.length,
            currentStepData: TOUR_STEPS[currentStep], activeFeedTab,
            startTour, nextStep, prevStep, endTour,
        }}>
            {children}
        </TourContext.Provider>
    )
}

export function useTour() {
    const ctx = useContext(TourContext)
    if (!ctx) throw new Error('useTour must be used within TourProvider')
    return ctx
}

export { TOUR_STORAGE_KEY }
