import { PrismaClient } from '@prisma/client'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding demo data...')

  // 1. Создаем пользователей
  const password = await hash('123456', 10)
  
  const users = [
    { email: 'user1@demo.com', username: 'MaxMustang', password, xp: 1500, level: 3 },
    { email: 'user2@demo.com', username: 'AnnaTech', password, xp: 800, level: 2 },
    { email: 'user3@demo.com', username: 'GamerPro', password, xp: 3200, level: 5 },
    { email: 'user4@demo.com', username: 'FoodLover', password, xp: 450, level: 1 },
  ]

  const createdUsers = []
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u,
    })
    createdUsers.push(user)
  }
  const [u1, u2, u3, u4] = createdUsers

  // 2. Создаем сообщества
  const communities = [
    {
      name: 'Автолюбители',
      slug: 'auto-fans',
      description: 'Всё про автомобили, тюнинг и гонки.',
      icon: '🚗',
      isActive: true,
      minCorrect: 2,
    },
    {
      name: 'Геймеры',
      slug: 'gamers',
      description: 'Новости киберспорта и лучшие игры.',
      icon: '🎮',
      isActive: true,
      minCorrect: 2,
    }
  ]

  const createdCommunities = []
  // Автолюбители
  const comm1 = await prisma.community.upsert({
    where: { slug: communities[0].slug },
    update: {},
    create: {
      ...communities[0],
      questions: {
        create: [
          { question: 'Какой двигатель считается самым надежным (миллионник)?', options: ['1JZ-GTE', 'ВАЗ 2108', 'V8 Hemi', 'Электродвигатель'], correctIndex: 0 },
          { question: 'Что означает аббревиатура JDM?', options: ['Japan Domestic Market', 'Just Do Magic', 'Jeep Daily Motor'], correctIndex: 0 },
          { question: 'Какой из этих брендов НЕ японский?', options: ['Toyota', 'Honda', 'Hyundai', 'Subaru'], correctIndex: 2 }
        ]
      },
      members: {
        create: [
          { userId: u1.id, score: 3 },
          { userId: u2.id, score: 2 }
        ]
      }
    }
  })
  createdCommunities.push(comm1)

  // Геймеры
  const comm2 = await prisma.community.upsert({
    where: { slug: communities[1].slug },
    update: {},
    create: {
      ...communities[1],
      questions: {
        create: [
          { question: 'В каком году вышла CS:GO?', options: ['2010', '2012', '2014', '2015'], correctIndex: 1 },
          { question: 'Кто создал серию игр Mario?', options: ['Sega', 'Sony', 'Nintendo', 'Microsoft'], correctIndex: 2 }
        ]
      },
      members: {
        create: [
          { userId: u3.id, score: 2 },
          { userId: u4.id, score: 2 }
        ]
      }
    }
  })
  createdCommunities.push(comm2)

  const [c1, c2] = createdCommunities

  // 3. Создаем опросы разных типов

  // --- Обычный опрос (2 варианта с картинками)
  await prisma.poll.create({
    data: {
      userId: u4.id,
      title: 'Что лучше на завтрак?',
      category: 'food',
      type: 'poll',
      options: {
        create: [
          { text: 'Сырники', order: 0, imageUrl: 'https://images.unsplash.com/photo-1542276840-34863c3d52cb?w=400' },
          { text: 'Яичница', order: 1, imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400' }
        ]
      }
    }
  })

  // --- Текстовый опрос (4 варианта)
  await prisma.poll.create({
    data: {
      userId: u2.id,
      title: 'Какой смартфон планируете купить в 2026 году?',
      category: 'tech',
      type: 'poll',
      options: {
        create: [
          { text: 'iPhone', order: 0 },
          { text: 'Samsung Galaxy', order: 1 },
          { text: 'Google Pixel', order: 2 },
          { text: 'Xiaomi / Другой китаец', order: 3 },
        ]
      }
    }
  })

  // --- Шкала (Text options 0-10)
  await prisma.poll.create({
    data: {
      userId: u1.id,
      title: 'Оцените новый дизайн приложения PhotoVote от 1 до 10',
      category: 'tech',
      type: 'poll',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
      options: {
        create: Array.from({ length: 10 }).map((_, i) => ({
          text: String(i + 1),
          order: i
        }))
      }
    }
  })

  // --- Да / Нет
  await prisma.poll.create({
    data: {
      userId: u3.id,
      title: 'Согласны ли вы с отменой удаленки в крупных IT-компаниях?',
      category: 'other',
      type: 'poll',
      options: {
        create: [
          { text: 'Да, в офисе эффективнее', order: 0 },
          { text: 'Нет, удаленка - наше все', order: 1 }
        ]
      }
    }
  })

  // --- Викторина (Quiz - Знания)
  const quiz = await prisma.poll.create({
    data: {
      userId: u2.id,
      title: 'Какая планета самая горячая в Солнечной системе?',
      category: 'other',
      type: 'quiz',
      explanation: 'Венера самая горячая из-за плотной атмосферы, создающей сильный парниковый эффект. Температура на поверхности достигает ~462°C.',
      options: {
        create: [
          { text: 'Меркурий', order: 0 },
          { text: 'Марс', order: 1 },
          { text: 'Венера', order: 2 },
          { text: 'Юпитер', order: 3 },
        ]
      }
    },
    include: { options: true }
  })
  
  // Устанавливаем правильный ответ для квиза (Венера, order 2)
  const correctOption = quiz.options.find(o => o.order === 2)
  if (correctOption) {
    await prisma.poll.update({
      where: { id: quiz.id },
      data: { correctOptionId: correctOption.id }
    })
  }

  // --- Опрос внутри сообщества (Геймеры)
  await prisma.poll.create({
    data: {
      userId: u3.id,
      title: 'Лучший автосимулятор всех времен?',
      category: 'tech',
      type: 'poll',
      communityId: c2.id, 
      options: {
        create: [
          { text: 'Gran Turismo', order: 0 },
          { text: 'Forza Horizon', order: 1 },
          { text: 'Assetto Corsa', order: 2 },
          { text: 'Need for Speed', order: 3 }
        ]
      }
    }
  })

  // --- Опрос внутри сообщества (Авто)
  await prisma.poll.create({
    data: {
      userId: u1.id,
      title: 'Что выберете для города?',
      category: 'auto',
      type: 'poll',
      communityId: c1.id, 
      options: {
        create: [
          { text: 'Кроссовер (SUV)', order: 0 },
          { text: 'Горячий хэтчбек', order: 1 },
          { text: 'Большой седан', order: 2 },
          { text: 'Электрокар', order: 3 }
        ]
      }
    }
  })

  // 4. Пари (Predictions)
  await prisma.prediction.create({
    data: {
      userId: u1.id,
      title: 'Кто выиграет Лигу Чемпионов 2026?',
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // +30 дней
      status: 'active',
      options: {
        create: [
          { text: 'Реал Мадрид', order: 0 },
          { text: 'Манчестер Сити', order: 1 },
          { text: 'Бавария', order: 2 },
          { text: 'ПСЖ', order: 3 },
        ]
      }
    }
  })

  await prisma.prediction.create({
    data: {
      userId: u2.id,
      title: 'Будет ли Apple анонсировать складной iPhone в 2026 году?',
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10), // +10 дней
      status: 'active',
      options: {
        create: [
          { text: 'Да', order: 0 },
          { text: 'Нет', order: 1 }
        ]
      }
    }
  })

  console.log('✅ All test data seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
