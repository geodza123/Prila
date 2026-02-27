import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const communities = [
    {
        name: 'Киноманы',
        slug: 'cinema',
        description: 'Сообщество для истинных ценителей кино. Обсуждаем фильмы, режиссёров и актёров.',
        icon: '🎬',
        minCorrect: 2,
        questions: [
            {
                question: 'Кто режиссёр фильма «Бойцовский клуб»?',
                options: ['Квентин Тарантино', 'Дэвид Финчер', 'Кристофер Нолан', 'Мартин Скорсезе'],
                correctIndex: 1,
            },
            {
                question: 'Какой фильм получил «Оскар» за лучший фильм в 2024 году?',
                options: ['Барби', 'Оппенгеймер', 'Бедные-несчастные', 'Убийцы цветочной луны'],
                correctIndex: 1,
            },
            {
                question: 'Что такое «Dutch angle» в кинематографии?',
                options: ['Наклонённый ракурс камеры', 'Метод монтажа', 'Тип освещения', 'Звуковой эффект'],
                correctIndex: 0,
            },
        ],
    },
    {
        name: 'Гурманы',
        slug: 'food',
        description: 'Для тех, кто разбирается в еде и кулинарии. Делимся рецептами и открытиями.',
        icon: '🍕',
        minCorrect: 2,
        questions: [
            {
                question: 'Что означает «аль денте»?',
                options: ['Слегка недоваренные макароны', 'Острый соус', 'Способ нарезки', 'Тип муки'],
                correctIndex: 0,
            },
            {
                question: 'Из чего готовят гуакамоле?',
                options: ['Томаты', 'Авокадо', 'Баклажаны', 'Кабачки'],
                correctIndex: 1,
            },
            {
                question: 'Какая страна — родина суши?',
                options: ['Китай', 'Корея', 'Япония', 'Таиланд'],
                correctIndex: 2,
            },
        ],
    },
    {
        name: 'Путешествия',
        slug: 'travel',
        description: 'Сообщество путешественников. Делимся маршрутами, лайфхаками и впечатлениями.',
        icon: '✈️',
        minCorrect: 2,
        questions: [
            {
                question: 'Какой город называют «Городом ангелов»?',
                options: ['Нью-Йорк', 'Лос-Анджелес', 'Бангкок', 'Рим'],
                correctIndex: 2, // Бангкок — официально «Крунг Тхеп» = «Город ангелов»
            },
            {
                question: 'В какой стране находится Мачу-Пикчу?',
                options: ['Мексика', 'Колумбия', 'Перу', 'Боливия'],
                correctIndex: 2,
            },
            {
                question: 'Какое море омывает Мальдивы?',
                options: ['Средиземное', 'Красное', 'Индийский океан', 'Тихий океан'],
                correctIndex: 2,
            },
        ],
    },
    {
        name: 'Автоклуб',
        slug: 'cars',
        description: 'Для автолюбителей и знатоков техники. Обсуждаем тачки, тюнинг и автоспорт.',
        icon: '🚗',
        minCorrect: 2,
        questions: [
            {
                question: 'Какая марка выпускает модель 911?',
                options: ['BMW', 'Mercedes', 'Porsche', 'Audi'],
                correctIndex: 2,
            },
            {
                question: 'Что означает аббревиатура BMW?',
                options: ['Bavarian Motor Works', 'Berlin Motor Werke', 'Best Motor Worldwide', 'British Motor Works'],
                correctIndex: 0,
            },
            {
                question: 'Какой двигатель стоит в Tesla?',
                options: ['Бензиновый', 'Дизельный', 'Электрический', 'Гибридный'],
                correctIndex: 2,
            },
        ],
    },
    {
        name: 'Мода и Стиль',
        slug: 'fashion',
        description: 'Для тех, кто следит за трендами. Обсуждаем стиль, бренды и модные образы.',
        icon: '👗',
        minCorrect: 2,
        questions: [
            {
                question: 'Какой бренд основал Коко Шанель?',
                options: ['Dior', 'Chanel', 'Gucci', 'Prada'],
                correctIndex: 1,
            },
            {
                question: 'Что такое «haute couture»?',
                options: ['Массовое производство', 'Высокая мода, пошив на заказ', 'Уличный стиль', 'Спортивная одежда'],
                correctIndex: 1,
            },
            {
                question: 'В каком городе проходит главная Неделя моды?',
                options: ['Токио', 'Берлин', 'Париж', 'Лос-Анджелес'],
                correctIndex: 2,
            },
        ],
    },
    {
        name: 'Музыка',
        slug: 'music',
        description: 'Сообщество меломанов. Обсуждаем жанры, исполнителей и новые релизы.',
        icon: '🎵',
        minCorrect: 2,
        questions: [
            {
                question: 'Кто является «Королём поп-музыки»?',
                options: ['Элвис Пресли', 'Майкл Джексон', 'Принс', 'Фредди Меркьюри'],
                correctIndex: 1,
            },
            {
                question: 'Сколько участников в группе The Beatles?',
                options: ['3', '4', '5', '6'],
                correctIndex: 1,
            },
            {
                question: 'Что такое BPM в музыке?',
                options: ['Громкость', 'Ударов в минуту (темп)', 'Формат файла', 'Тип микрофона'],
                correctIndex: 1,
            },
        ],
    },
]

async function seed() {
    console.log('🌱 Seeding communities...')

    for (const c of communities) {
        const existing = await prisma.community.findUnique({ where: { slug: c.slug } })
        if (existing) {
            console.log(`  ⏭️  ${c.name} already exists, skipping`)
            continue
        }

        await prisma.community.create({
            data: {
                name: c.name,
                slug: c.slug,
                description: c.description,
                icon: c.icon,
                minCorrect: c.minCorrect,
                questions: {
                    create: c.questions.map((q, i) => ({
                        question: q.question,
                        options: q.options,
                        correctIndex: q.correctIndex,
                        order: i,
                    })),
                },
            },
        })
        console.log(`  ✅ ${c.icon} ${c.name} — ${c.questions.length} questions`)
    }

    console.log('✨ Seeding complete!')
}

seed()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
