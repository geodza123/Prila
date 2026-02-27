import { PrismaClient } from '@prisma/client'

/**
 * Прогрессивная уровневая система XP
 * 
 * Каждый уровень требует больше XP, чем предыдущий.
 * Формула порога: round(100 * 1.5^(level - 2)) для level >= 2
 * 
 * | Level | Нужно XP | Всего XP | Название     |
 * |-------|----------|----------|--------------|
 * | 1     | 0        | 0        | Новичок      |
 * | 2     | 100      | 100      | Зритель      |
 * | 3     | 200      | 300      | Участник     |
 * | 4     | 350      | 650      | Эксперт      |
 * | 5     | 500      | 1150     | Мастер       |
 * | 6     | 750      | 1900     | Гуру         |
 * | 7     | 1000     | 2900     | Легенда      |
 * | 8     | 1500     | 4400     | Титан        |
 * | 9     | 2000     | 6400     | Элита        |
 * | 10    | 3000     | 9400     | Бог мнений   |
 */

const LEVEL_THRESHOLDS = [0, 100, 300, 650, 1150, 1900, 2900, 4400, 6400, 9400]
const MAX_LEVEL = LEVEL_THRESHOLDS.length

const LEVEL_NAMES: Record<number, string> = {
    1: 'Новичок',
    2: 'Зритель',
    3: 'Участник',
    4: 'Эксперт',
    5: 'Мастер',
    6: 'Гуру',
    7: 'Легенда',
    8: 'Титан',
    9: 'Элита',
    10: 'Бог мнений',
}

/** Определить уровень по текущему XP */
export function calculateLevel(xp: number): number {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
    }
    return 1
}

/** XP, необходимые для следующего уровня (0 если максимальный) */
export function xpToNextLevel(xp: number): number {
    const level = calculateLevel(xp)
    if (level >= MAX_LEVEL) return 0
    return LEVEL_THRESHOLDS[level] - xp
}

/** Прогресс текущего уровня в процентах (0-100) */
export function levelProgress(xp: number): number {
    const level = calculateLevel(xp)
    if (level >= MAX_LEVEL) return 100
    const currentThreshold = LEVEL_THRESHOLDS[level - 1]
    const nextThreshold = LEVEL_THRESHOLDS[level]
    const range = nextThreshold - currentThreshold
    return Math.round(((xp - currentThreshold) / range) * 100)
}

/** Название текущего уровня */
export function getLevelName(level: number): string {
    return LEVEL_NAMES[Math.min(level, MAX_LEVEL)] || LEVEL_NAMES[1]
}

/** Все пороги уровней (для отображения на фронте) */
export function getLevelThresholds() {
    return LEVEL_THRESHOLDS.map((threshold, i) => ({
        level: i + 1,
        threshold,
        name: LEVEL_NAMES[i + 1],
    }))
}

/** Начислить XP и автоматически пересчитать уровень */
export async function addXp(
    prisma: PrismaClient,
    userId: string,
    amount: number
): Promise<{ xp: number; level: number; levelName: string; leveledUp: boolean }> {
    const user = await prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: amount } },
        select: { xp: true, level: true },
    })

    const newLevel = calculateLevel(user.xp)
    const leveledUp = newLevel > user.level

    if (leveledUp) {
        await prisma.user.update({
            where: { id: userId },
            data: { level: newLevel },
        })
    }

    return {
        xp: user.xp,
        level: newLevel,
        levelName: getLevelName(newLevel),
        leveledUp,
    }
}

/**
 * Списать XP (для ставок в Пари, бустов и т.д.)
 * Возвращает false если недостаточно XP
 */
export async function deductXp(
    prisma: PrismaClient,
    userId: string,
    amount: number
): Promise<{ success: boolean; xp: number; level: number }> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { xp: true },
    })

    if (!user || user.xp < amount) {
        return { success: false, xp: user?.xp ?? 0, level: calculateLevel(user?.xp ?? 0) }
    }

    const updated = await prisma.user.update({
        where: { id: userId },
        data: { xp: { decrement: amount } },
        select: { xp: true },
    })

    const newLevel = calculateLevel(updated.xp)
    await prisma.user.update({
        where: { id: userId },
        data: { level: newLevel },
    })

    return { success: true, xp: updated.xp, level: newLevel }
}
