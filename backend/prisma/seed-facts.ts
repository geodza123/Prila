/**
 * Seed: 5 quiz-фактов для рубрики «А вы знали?»
 * Запуск: npx tsx prisma/seed-facts.ts
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const FACTS = [
    {
        title: 'У осьминога три сердца 🐙',
        explanation: 'Да, это правда! Два жаберных сердца качают кровь через жабры, а одно системное — по всему телу. При плавании системное сердце останавливается, поэтому осьминоги предпочитают ползать.',
        options: ['Правда', 'Миф'],
        correctIndex: 0,
    },
    {
        title: 'Мёд не портится тысячи лет 🍯',
        explanation: 'Абсолютная правда! Археологи находили мёд в гробницах фараонов возрастом 3000 лет — он был пригоден к употреблению. Секрет в низком содержании воды и кислой среде.',
        options: ['Правда', 'Миф'],
        correctIndex: 0,
    },
    {
        title: 'Эйфелева башня летом выше, чем зимой 🗼',
        explanation: 'Правда! Из-за теплового расширения металла Эйфелева башня летом вырастает примерно на 15 см. Верхушка также может отклоняться от центра на 18 см из-за неравномерного нагрева солнцем.',
        options: ['Правда', 'Миф'],
        correctIndex: 0,
    },
    {
        title: 'Банан — это ягода, а клубника — нет 🍌',
        explanation: 'Ботанически это верно! Банан развивается из одного цветка с одной завязью — это ягода. А клубника — ложная ягода, её «семечки» на поверхности — это отдельные плоды.',
        options: ['Правда', 'Миф'],
        correctIndex: 0,
    },
    {
        title: 'Великая Китайская стена видна из космоса невооружённым глазом 🧱',
        explanation: 'Это миф! Астронавты подтвердили, что стену невозможно увидеть с орбиты без оптики. Она длинная, но слишком узкая (6-9 метров) — как попытаться разглядеть волос с 3 км.',
        options: ['Правда', 'Миф'],
        correctIndex: 1,
    },
]

async function seed() {
    const admin = await prisma.user.findFirst({ where: { role: 'admin' } })
    if (!admin) {
        console.error('❌ Админ-пользователь не найден')
        process.exit(1)
    }

    // Проверяем, есть ли уже факты
    const existing = await prisma.poll.count({ where: { category: 'didyouknow' } })
    if (existing > 0) {
        console.log(`⏭️  Уже есть ${existing} фактов, пропускаем seed`)
        await prisma.$disconnect()
        return
    }

    for (const fact of FACTS) {
        const poll = await prisma.poll.create({
            data: {
                title: fact.title,
                category: 'didyouknow',
                isOfficial: true,
                type: 'quiz',
                explanation: fact.explanation,
                userId: admin.id,
                options: {
                    create: fact.options.map((text, i) => ({ text, order: i }))
                }
            },
            include: { options: true }
        })

        const correctOption = poll.options[fact.correctIndex]
        if (correctOption) {
            await prisma.poll.update({
                where: { id: poll.id },
                data: { correctOptionId: correctOption.id }
            })
        }

        console.log(`✅ ${fact.title}`)
    }

    console.log(`\n🎉 Создано ${FACTS.length} quiz-фактов!`)
    await prisma.$disconnect()
}

seed()
