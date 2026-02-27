import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * 10+ тематических загадок (category: 'riddle')
 * Каждая — quiz с 3-4 вариантами и развёрнутым объяснением
 */
const RIDDLES = [
    {
        title: '🔬 Какой газ составляет ~78% атмосферы Земли?',
        options: ['Кислород', 'Азот', 'Углекислый газ', 'Аргон'],
        correctIndex: 1,
        explanation: 'Азот (N₂) составляет около 78% атмосферы. Кислород — только 21%. Многие путают, думая что кислорода больше всего.'
    },
    {
        title: '🏛 Какой город был столицей Римской империи после Рима?',
        options: ['Афины', 'Константинополь', 'Карфаген', 'Александрия'],
        correctIndex: 1,
        explanation: 'Константинополь (ныне Стамбул) стал новой столицей в 330 г. н.э. при императоре Константине I Великом.'
    },
    {
        title: '🌍 Какая страна имеет больше всего часовых поясов?',
        options: ['Россия', 'США', 'Франция', 'Китай'],
        correctIndex: 2,
        explanation: 'Франция имеет 12 часовых поясов благодаря заморским территориям по всему миру! Россия — 11, США — 6.'
    },
    {
        title: '🧬 Сколько костей в теле взрослого человека?',
        options: ['180', '206', '256', '312'],
        correctIndex: 1,
        explanation: 'У взрослого человека 206 костей. У новорождённого — около 270, но многие срастаются с возрастом.'
    },
    {
        title: '🌊 Какой океан самый глубокий?',
        options: ['Атлантический', 'Индийский', 'Тихий', 'Северный Ледовитый'],
        correctIndex: 2,
        explanation: 'Тихий океан — самый глубокий. Марианская впадина (10 994 м) находится именно в нём. Также он самый большой по площади.'
    },
    {
        title: '⚡ Что движется быстрее: свет или звук?',
        options: ['Звук', 'Свет', 'Одинаково', 'Зависит от среды'],
        correctIndex: 1,
        explanation: 'Свет движется со скоростью ~300 000 км/с, звук — ~343 м/с. Именно поэтому мы сначала видим молнию, а потом слышим гром.'
    },
    {
        title: '🎨 Какой цвет получится при смешении синего и жёлтого?',
        options: ['Оранжевый', 'Фиолетовый', 'Зелёный', 'Коричневый'],
        correctIndex: 2,
        explanation: 'При субтрактивном смешении (краски) синий + жёлтый = зелёный. Это базовое правило цветоведения.'
    },
    {
        title: '🐋 Какое животное — самое большое из когда-либо существовавших?',
        options: ['Мегалодон', 'Тираннозавр рекс', 'Синий кит', 'Аргентинозавр'],
        correctIndex: 2,
        explanation: 'Синий кит — до 33 метров и 190 тонн. Это крупнейшее животное в истории Земли, включая динозавров!'
    },
    {
        title: '🌙 Сколько времени свет от Солнца идёт до Земли?',
        options: ['8 секунд', '8 минут', '80 минут', '8 часов'],
        correctIndex: 1,
        explanation: 'Около 8 минут 20 секунд. Расстояние ~150 млн км при скорости света ~300 000 км/с.'
    },
    {
        title: '🗺 Какая река — самая длинная в мире?',
        options: ['Амазонка', 'Нил', 'Миссисипи', 'Янцзы'],
        correctIndex: 1,
        explanation: 'Нил (~6 650 км) считается самой длинной рекой, хотя по объёму воды Амазонка значительно больше.'
    },
    {
        title: '🧊 При какой температуре вода кипит на вершине Эвереста?',
        options: ['100°C', '85°C', '71°C', '50°C'],
        correctIndex: 2,
        explanation: 'На высоте ~8 849 м давление значительно ниже, поэтому вода кипит при ~71°C. Из-за этого там невозможно сварить яйцо!'
    },
    {
        title: '🎵 Какой музыкальный инструмент имеет 88 клавиш?',
        options: ['Орган', 'Аккордеон', 'Фортепиано', 'Синтезатор'],
        correctIndex: 2,
        explanation: 'Стандартное фортепиано имеет 88 клавиш: 52 белые и 36 чёрные, охватывая 7+ октав.'
    }
]

async function seedRiddles() {
    const admin = await prisma.user.findFirst({ where: { role: 'admin' } })
    if (!admin) {
        console.error('Нет admin-пользователя для привязки загадок')
        process.exit(1)
    }

    // Проверяем, есть ли уже загадки
    const existing = await prisma.poll.count({ where: { category: 'riddle' } })
    if (existing > 0) {
        console.log(`Загадки уже существуют (${existing} шт.), пропускаем`)
        return
    }

    for (const riddle of RIDDLES) {
        const poll = await prisma.poll.create({
            data: {
                title: riddle.title,
                category: 'riddle',
                isOfficial: true,
                type: 'quiz',
                explanation: riddle.explanation,
                userId: admin.id,
                options: {
                    create: riddle.options.map((text, i) => ({ text, order: i }))
                }
            },
            include: { options: true }
        })

        // Устанавливаем правильный ответ
        const correctOption = poll.options[riddle.correctIndex]
        if (correctOption) {
            await prisma.poll.update({
                where: { id: poll.id },
                data: { correctOptionId: correctOption.id }
            })
        }
        console.log(`✅ ${riddle.title}`)
    }

    console.log(`\n🧩 Засеяно ${RIDDLES.length} загадок`)
}

seedRiddles()
    .catch(e => { console.error(e); process.exit(1) })
    .finally(() => prisma.$disconnect())
