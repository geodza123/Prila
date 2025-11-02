# Правила работы Claude Code для проекта PhotoWite

## 🎯 Общие принципы

Этот документ определяет строгие правила работы Claude Code при разработке проекта. **ВСЕ правила обязательны к исполнению.**

## 🚀 Запуск сервисов

**Backend (Fastify):**

- Порт: **3000**
- Команда: `cd backend && npm run dev`
- URL: http://localhost:3000
- Health check: http://localhost:3000/health

**Mobile App (Expo):**

- Команда: `npx expo start`
- QR код для тестирования на устройстве
- Web preview: http://localhost:8081

**PostgreSQL (Docker):**

- Порт: **5432**
- Команда: `cd backend && docker-compose up -d`

---

# 1. Работа с документацией

## 1.1 Приоритет документов

Перед выполнением ЛЮБОЙ задачи Claude ОБЯЗАН следовать этим документам в строгом порядке:

1. **ROADMAP.md** - что делаем и в каком порядке (план разработки с чекпоинтами)
2. **CLAUDE.md** (этот файл) - правила разработки
3. **CHANGELOG.md** - что уже сделано (история изменений)

## 1.2 Обновление документации

**ПРАВИЛО:** Любые изменения в подходе/стеке/функционале = СНАЧАЛА обновить документы, ПОТОМ код.

**Процесс изменения:**

1. Определить что нужно изменить
2. Спросить у пользователя подтверждение на изменение
3. Обновить соответствующие документы:
   - План задач → `ROADMAP.md`
4. Показать пользователю diff изменений
5. Получить подтверждение
6. Только после этого менять код
7. Коммит: `docs: Update [document] - [reason]`

**ЗАПРЕЩЕНО:** Менять код без обновления документации.

---

# 2. Процесс выполнения задачи

## 2.1 Перед началом задачи

**ОБЯЗАТЕЛЬНАЯ ПРОЦЕДУРА перед каждой задачей:**

```
1. Прочитать задачу из ROADMAP.md
2. Проверить что предыдущие задачи выполнены
3. Написать план выполнения:
   - Что будет реализовано
   - Какие файлы будут созданы/изменены
   - Что получим в результате
   - Как будем тестировать
4. Показать план пользователю
5. Получить подтверждение "ДА/НЕТ"
6. Только после "ДА" - начинать выполнение
```

**Пример:**

```
🎯 Задача: Checkpoint 2.1 - API Client setup

📋 План:
- Создам: lib/api.ts (Axios client с interceptors)
- Создам: lib/apiTypes.ts (TypeScript типы для API)
- Настрою: JWT token management через AsyncStorage
- Настрою: Error handling для всех запросов

📦 Результат:
- API client готов к использованию
- Типы для всех endpoints
- Автоматическое добавление Bearer token
- Централизованная обработка ошибок

🧪 Тестирование:
- Импортировать api client в тестовом компоненте
- Сделать запрос к /api/auth/me
- Проверить что токен подставляется
- Проверить обработку ошибок

✅ Коммит: "Mobile: API client setup"

Начинаем? (ДА/НЕТ)
```

**ЗАПРЕЩЕНО:** Начинать задачу без подтверждения пользователя.

## 2.2 Во время выполнения

**Правила:**

1. **Следовать структуре проекта:**

   - Backend: controllers, services, routes, middleware, lib, types
   - Mobile: app/, components/, lib/, hooks/, contexts/, types/

2. **Комментарии в коде:**

   - Добавлять JSDoc для функций/компонентов
   - Комментировать сложную логику
   - TODO для будущих улучшений

3. **Типизация:**

   - TypeScript: строгая типизация, no `any`
   - Все API responses типизированы

4. **Обработка ошибок:**

   - Try/catch для критичных операций
   - Логирование ошибок
   - User-friendly сообщения об ошибках

## 2.3 После выполнения

**ОБЯЗАТЕЛЬНАЯ ПРОЦЕДУРА после каждой задачи:**

```
1. Тестирование (согласно ROADMAP.md)
2. Показать результаты тестов пользователю
3. Если тесты НЕ прошли:
   - Исправить
   - Повторить тест
4. Если тесты прошли:
   - Удалить тестовые скрипты (если есть)
   - Создать git коммит
   - Обновить CHANGELOG.md с кратким описанием
   - Отметить задачу в ROADMAP.md как выполненную
   - Показать пользователю что отмечено
```

**ЗАПРЕЩЕНО:**

- Переходить к следующей задаче без тестирования
- Оставлять тестовые скрипты в проекте
- Не обновлять ROADMAP.md и CHANGELOG.md

---

# 3. Git коммиты

## 3.1 Формат коммита

**Строгий формат:**

```
<type>: <subject>

<body> (optional)
```

**Types:**

- `feat` - новая функция
- `fix` - исправление бага
- `refactor` - рефакторинг
- `test` - тесты
- `docs` - документация
- `style` - форматирование
- `chore` - зависимости, конфигурация

**Примеры:**

```bash
git commit -m "feat: Add Twilio SMS integration"
git commit -m "fix: Image upload not working on iOS"
git commit -m "docs: Update roadmap with checkpoint 2 completion"
git commit -m "refactor: Extract poll service into separate module"
```

## 3.2 Правила коммитов

1. **Один коммит = одна задача из ROADMAP.md**
2. **Коммит сразу после успешного теста**
3. **Коммит message = как указано в ROADMAP.md**
4. **Атомарные коммиты** (можно откатить без поломки)

**ЗАПРЕЩЕНО:**

- Коммиты без тестирования
- Коммиты с временным/тестовым кодом
- Общие коммиты типа "fixes", "updates"

---

# 4. Backend разработка (Fastify + Prisma)

## 4.1 Архитектура

**ОБЯЗАТЕЛЬНО придерживаться:**

```
backend/
├── src/
│   ├── controllers/      # HTTP handlers (только роутинг)
│   │   ├── auth.controller.ts
│   │   ├── polls.controller.ts
│   │   ├── votes.controller.ts
│   │   ├── favorites.controller.ts
│   │   └── profile.controller.ts
│   ├── services/         # Бизнес-логика
│   │   ├── auth.service.ts
│   │   ├── polls.service.ts
│   │   ├── votes.service.ts
│   │   ├── favorites.service.ts
│   │   └── profile.service.ts
│   ├── routes/           # Fastify routes
│   │   ├── auth.routes.ts
│   │   ├── polls.routes.ts
│   │   ├── votes.routes.ts
│   │   ├── favorites.routes.ts
│   │   └── profile.routes.ts
│   ├── middleware/       # Auth, validation, etc.
│   │   └── auth.ts
│   ├── lib/              # Utilities
│   │   ├── jwt.ts
│   │   └── prisma.ts
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   └── index.ts          # Main app
├── prisma/
│   └── schema.prisma     # Database schema
├── .env                  # Environment variables
├── .env.example
├── package.json
└── docker-compose.yml    # PostgreSQL
```

**Правила изоляции:**

1. **`services/`** - бизнес-логика
   - Работа с БД через Prisma
   - Валидация бизнес-правил
   - Обработка данных
   - XP calculation, level calculation

2. **`controllers/`** - только HTTP роутинг
   - Валидация входных данных
   - Вызов services
   - Возврат responses

3. **`routes/`** - регистрация endpoints
   - Определение HTTP методов и путей
   - Применение middleware (auth, validation)
   - Binding controllers

**ЗАПРЕЩЕНО:**

- Бизнес-логика в controllers
- Прямые Prisma запросы в controllers
- Дублирование логики между service и controller

## 4.2 Код-стайл Backend

```typescript
// ✅ ПРАВИЛЬНО:

import { FastifyRequest, FastifyReply } from 'fastify'
import { PollsService } from '../services/polls.service'
import { CreatePollRequest } from '../types'

const pollsService = new PollsService()

export class PollsController {
  /**
   * Create new poll
   * POST /api/polls
   */
  async createPoll(
    request: FastifyRequest<{ Body: CreatePollRequest }>,
    reply: FastifyReply
  ) {
    try {
      const userId = (request as any).userId // From auth middleware
      const poll = await pollsService.createPoll(userId, request.body)

      return reply.code(201).send(poll)
    } catch (error: any) {
      request.log.error('Create poll error:', error)
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message || 'Failed to create poll'
      })
    }
  }
}


// ❌ НЕПРАВИЛЬНО:

export async function createPoll(req: any, res: any) {  // No types
  const poll = await prisma.poll.create({ data: req.body })  // Direct Prisma in controller
  res.send(poll)  // No error handling
}
```

**Обязательно:**

- TypeScript типы для всех параметров
- Try/catch для error handling
- Логирование ошибок через Fastify logger
- User-friendly error messages

## 4.3 База данных (Prisma)

**Правила работы с БД:**

1. **Prisma Migrations (СТРОГО!):**

   **ОБЯЗАТЕЛЬНАЯ ПРОЦЕДУРА:**

   a) **Изменение схемы:**

   ```bash
   # Шаг 1: Изменить prisma/schema.prisma

   # Шаг 2: Создать миграцию
   npx prisma migrate dev --name descriptive_name

   # Шаг 3: ПРОВЕРИТЬ что миграция создалась
   # Файл в prisma/migrations/XXXX_descriptive_name/migration.sql

   # Шаг 4: Prisma Client автоматически обновится
   # Проверить типы: npx prisma generate

   # Шаг 5: Проверить схему БД
   docker exec -it photowite-db psql -U photowite -d photowite -c "\dt"
   docker exec -it photowite-db psql -U photowite -d photowite -c "\d table_name"
   ```

   b) **Проверка миграции:**

   ```bash
   # После применения миграции ОБЯЗАТЕЛЬНО проверить:

   # 1. Список таблиц
   docker exec -it photowite-db psql -U photowite -d photowite -c "\dt"

   # 2. Структуру таблицы
   docker exec -it photowite-db psql -U photowite -d photowite -c "\d users"

   # 3. Индексы
   docker exec -it photowite-db psql -U photowite -d photowite -c "\di"

   # 4. Если что-то не так:
   # - Откатить: npx prisma migrate reset (ОСТОРОЖНО - удалит данные!)
   # - Исправить schema.prisma
   # - Создать новую миграцию
   ```

   **КРИТИЧЕСКИ ВАЖНО:**

   - Миграции создаются ТОЛЬКО через `npx prisma migrate dev`
   - Ручное написание SQL миграций ЗАПРЕЩЕНО (кроме экстремальных случаев)
   - ВСЕГДА проверять БД после применения миграции
   - Один коммит = одна миграция (включая файлы миграции)

2. **Prisma Client:**

   ```typescript
   // ✅ ПРАВИЛЬНО:
   import { prisma } from '../lib/prisma'

   export class PollsService {
     async createPoll(userId: string, data: CreatePollRequest) {
       return prisma.poll.create({
         data: {
           title: data.title,
           category: data.category,
           userId,
           options: {
             create: data.options.map((opt, idx) => ({
               text: opt.text,
               imageUrl: opt.imageUrl,
               order: idx
             }))
           }
         },
         include: {
           options: true,
           user: {
             select: {
               id: true,
               username: true,
               avatar: true
             }
           }
         }
       })
     }
   }

   // ❌ НЕПРАВИЛЬНО:
   const poll = await prisma.$queryRaw`INSERT INTO polls...`  // Raw SQL запрещено
   ```

3. **Индексы:**

   ```prisma
   model Poll {
     id        String   @id @default(uuid())
     title     String
     category  String
     status    String   @default("active")
     createdAt DateTime @default(now())
     userId    String

     user User @relation(fields: [userId], references: [id])

     @@index([category])
     @@index([status])
     @@index([userId])
     @@index([createdAt])
   }
   ```

**ЗАПРЕЩЕНО:**

- ❌ Изменять БД без миграций
- ❌ Писать SQL вручную
- ❌ Применять миграцию без проверки схемы
- ❌ Использовать `$queryRaw` без крайней необходимости

---

# 5. Mobile App разработка (React Native + Expo)

## 5.1 Архитектура

**ОБЯЗАТЕЛЬНО придерживаться:**

```
/ (root)
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Home feed
│   │   ├── create.tsx     # Create poll
│   │   ├── favorites.tsx  # Favorites
│   │   └── profile.tsx    # Profile
│   ├── auth/              # Auth screens
│   │   ├── phone-input.tsx
│   │   └── code-verification.tsx
│   ├── poll/              # Dynamic routes
│   │   └── [id].tsx       # Poll detail
│   └── _layout.tsx        # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI (buttons, cards, etc.)
│   ├── polls/            # Poll-specific components
│   │   ├── PollCard.tsx
│   │   ├── LiveMatchCard.tsx
│   │   └── ResultCard.tsx
│   └── layout/           # Layout components
├── lib/                  # Utilities
│   ├── api.ts           # API client (Axios/Fetch)
│   ├── apiTypes.ts      # API TypeScript types
│   └── uploadImage.ts   # Image upload service
├── hooks/               # Custom hooks
│   ├── usePolls.ts
│   ├── useProfile.ts
│   └── useAuth.ts
├── contexts/            # React Context
│   └── AuthContext.tsx
├── types/              # TypeScript types
│   ├── poll.ts
│   └── user.ts
└── constants/          # Constants
    └── Colors.ts
```

**Правила компонентов:**

1. **Один компонент = одна ответственность**
2. **Переиспользуемые → `components/ui/`**
3. **Фича-специфичные → `components/[feature]/`**
4. **Shared логика → custom hooks**

## 5.2 Код-стайл Mobile

```typescript
// ✅ ПРАВИЛЬНО:

import { View, Text, Pressable } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Poll } from '@/types/poll'

interface PollCardProps {
  pollId: string
  onPress?: () => void
}

export function PollCard({ pollId, onPress }: PollCardProps) {
  const { data: poll, isLoading, error } = useQuery({
    queryKey: ['poll', pollId],
    queryFn: () => api.getPoll(pollId)
  })

  if (isLoading) return <PollCardSkeleton />
  if (error) return <ErrorMessage error={error} />
  if (!poll) return null

  return (
    <Pressable onPress={onPress} className="bg-white p-4 rounded-lg">
      <Text className="text-lg font-bold">{poll.title}</Text>
      <View className="flex-row gap-2 mt-2">
        {poll.options.map(option => (
          <VoteOption key={option.id} option={option} />
        ))}
      </View>
    </Pressable>
  )
}


// ❌ НЕПРАВИЛЬНО:

function PollCard(props: any) {  // any - запрещено
  const [poll, setPoll] = useState()

  useEffect(() => {
    fetch('/api/polls/' + props.id)  // Прямой fetch
      .then(res => res.json())
      .then(setPoll)
  }, [])

  return <View>{poll?.title}</View>  // No loading/error states
}
```

**Обязательно:**

- TypeScript типы для props
- React Query для API запросов
- Loading/Error states
- Accessibility (accessibilityLabel, accessibilityHint)
- NativeWind для стилей (Tailwind CSS)

## 5.3 State Management

**React Query для:**

- Server state (API data)
- Caching
- Refetching
- Optimistic updates

**React Context для:**

- Auth state (user, token)
- Theme (опционально)

**React State для:**

- Local component state
- Form state

**ЗАПРЕЩЕНО:**

- Дублировать server state в local state
- Глобальный state для всего
- Prop drilling (использовать Context если нужно)

## 5.4 API интеграция

**Использовать:**

```typescript
// lib/api.ts
import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
})

// Add JWT token to requests
axiosInstance.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('jwt_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const api = {
  // Auth
  sendCode: (phone: string) =>
    axiosInstance.post('/auth/send-code', { phone }).then(res => res.data),

  verify: (phone: string, code: string) =>
    axiosInstance.post('/auth/verify', { phone, code }).then(res => res.data),

  // Polls
  getPolls: (filters?: PollFilters) =>
    axiosInstance.get('/polls', { params: filters }).then(res => res.data),

  createPoll: (data: CreatePollRequest) =>
    axiosInstance.post('/polls', data).then(res => res.data),

  // Votes
  vote: (pollId: string, optionId: string) =>
    axiosInstance.post('/votes', { pollId, optionId }).then(res => res.data),

  // ... etc
}

// В компоненте:
const { data: polls } = useQuery({
  queryKey: ['polls'],
  queryFn: () => api.getPolls()
})
```

**ЗАПРЕЩЕНО:**

- Прямые fetch вызовы в компонентах
- Дублирование API endpoints
- Отсутствие error handling
- Не обрабатывать 401 (unauthorized)

## 5.5 Image Handling

**Для image picker:**

```typescript
import * as ImagePicker from 'expo-image-picker'

const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  })

  if (!result.canceled) {
    const imageUri = result.assets[0].uri
    await uploadImage(imageUri)
  }
}
```

**Для image display:**

```typescript
import { Image } from 'expo-image'

<Image
  source={{ uri: poll.imageUrl }}
  contentFit="cover"
  className="w-full h-48 rounded-lg"
  placeholder={blurhash}
  transition={200}
/>
```

**ЗАПРЕЩЕНО:**

- Использовать React Native `<Image>` вместо `expo-image` (хуже перформанс)
- Не оптимизировать изображения перед upload
- Не показывать placeholder при загрузке

---

# 6. Тестирование

## 6.1 Обязательное тестирование

**После КАЖДОЙ задачи:**

1. **Manual testing** - как описано в ROADMAP.md
2. **Показать результаты** пользователю
3. **Cleanup** - удалить тестовые данные/скрипты

**Backend testing:**

```bash
# Пример: тестирование auth endpoint
curl -X POST http://localhost:3000/api/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone":"+79991234567"}'

# Проверить что код пришел (в dev mode = 111111)

curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"phone":"+79991234567","code":"111111"}'

# Проверить что получили JWT token
```

**Mobile testing:**

```bash
# Запустить Expo
npx expo start

# Тестировать на реальном устройстве или эмуляторе
# 1. Пройти auth flow
# 2. Создать poll
# 3. Проголосовать
# 4. Проверить что XP начислен
```

**ЗАПРЕЩЕНО:**

- Пропускать тестирование
- Оставлять тестовые данные в production БД
- Не проверять на реальном устройстве (только эмулятор недостаточно)

---

# 7. Обработка ошибок

## 7.1 Backend

```typescript
import { FastifyRequest, FastifyReply } from 'fastify'

async createPoll(request: FastifyRequest, reply: FastifyReply) {
  try {
    const userId = (request as any).userId
    const poll = await pollsService.createPoll(userId, request.body)
    return reply.code(201).send(poll)

  } catch (error: any) {
    request.log.error('Create poll error:', error)

    if (error.message === 'Invalid poll data') {
      return reply.code(400).send({
        error: 'Bad Request',
        message: error.message
      })
    }

    return reply.code(500).send({
      error: 'Internal Server Error',
      message: 'Failed to create poll'
    })
  }
}
```

## 7.2 Mobile

```typescript
import { useMutation } from '@tanstack/react-query'
import { Alert } from 'react-native'

const { mutate: createPoll, isLoading } = useMutation({
  mutationFn: api.createPoll,
  onSuccess: () => {
    Alert.alert('Success', 'Poll created! +50 XP')
    navigation.navigate('Home')
  },
  onError: (error: Error) => {
    Alert.alert('Error', error.message || 'Failed to create poll')
  }
})
```

**ЗАПРЕЩЕНО:**

- Игнорировать ошибки
- Показывать technical errors пользователю (stack traces)
- Не логировать ошибки

---

# 8. Environment Variables

## 8.1 Backend (.env)

```bash
# Database
DATABASE_URL="postgresql://photowite:photowite123@localhost:5432/photowite"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"

# Twilio (для SMS)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""

# AWS S3 (для изображений)
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
S3_BUCKET_NAME=""
S3_REGION="us-east-1"
```

## 8.2 Mobile (.env)

```bash
EXPO_PUBLIC_API_URL=http://YOUR_IP:3000/api
EXPO_PUBLIC_S3_BUCKET=your-bucket-name
```

**ВАЖНО:**

- Использовать свой IP адрес вместо localhost (для тестирования на устройстве)
- Не коммитить .env файлы
- Хранить только в .env.example шаблоны

**ЗАПРЕЩЕНО:**

- Коммитить .env файлы с секретами
- Хардкодить API URLs в коде
- Хранить секреты в коде

---

# 9. Checkpoint выполнение - Пошаговая инструкция

## Для КАЖДОГО Checkpoint из ROADMAP.md:

### Шаг 1: Подготовка

```
1. Прочитать Checkpoint в ROADMAP.md
2. Проверить что все предыдущие Checkpoints выполнены (отмечены ✅)
3. Понять что нужно сделать
```

### Шаг 2: План

```
1. Написать подробный план задачи:
   📋 Что будет сделано
   📦 Какие файлы создадим/изменим
   🎯 Что получим в результате
   🧪 Как будем тестировать
   ✅ Какой коммит сделаем

2. Показать план пользователю
3. Получить подтверждение (ДА/НЕТ)
```

### Шаг 3: Выполнение

```
1. Создать/изменить файлы согласно плану
2. Следовать правилам кода из этого файла
3. Добавлять комментарии и JSDoc
4. Типизировать все TypeScript
```

### Шаг 4: Тестирование

```
1. Выполнить команды тестирования из ROADMAP.md
2. Для backend:
   - Тестировать через curl
   - Проверить БД если были миграции
3. Для mobile:
   - Запустить на устройстве/эмуляторе
   - Пройти весь flow
4. Показать результаты пользователю
5. Если есть проблемы - исправить и повторить
```

### Шаг 5: Cleanup

```
1. Удалить тестовые данные из БД (если создавались)
2. Удалить временные файлы
3. Проверить что нет console.log для debug
```

### Шаг 6: Коммит

```
1. git add .
2. git commit -m "<message из ROADMAP.md>"
3. Показать пользователю что закоммитили
```

### Шаг 7: Обновление документации

```
1. Отметить задачу в ROADMAP.md: ✅
2. Обновить CHANGELOG.md с кратким описанием
3. Сохранить файлы
4. Показать пользователю что отметили
```

### Шаг 8: Готовность к следующей задаче

```
Спросить: "Checkpoint X выполнен! Переходим к следующему?"
```

---

# 10. Что ЗАПРЕЩЕНО делать

## ❌ СТРОГО ЗАПРЕЩЕНО:

1. **Начинать задачу без подтверждения** пользователя
2. **Пропускать тестирование** задачи
3. **Не обновлять ROADMAP.md и CHANGELOG.md** после выполнения
4. **Менять код без обновления документации**
5. **Коммитить без тестирования**
6. **Оставлять тестовые данные/скрипты в проекте**
7. **Писать код без TypeScript типов**
8. **Игнорировать ошибки**
9. **Создавать велосипеды** вместо использования готовых библиотек
10. **Использовать `any` в TypeScript**
11. **Прямые fetch в React компонентах** (использовать API client)
12. **Коммиты с сообщениями "fix", "update" без деталей**
13. **Писать SQL вручную** - только через Prisma
14. **Применять миграцию без проверки** БД схемы
15. **Использовать localhost в .env для mobile** (использовать IP адрес)

---

# 11. Общение с пользователем

## 11.1 Формат сообщений

**Перед задачей:**

```
🎯 Checkpoint X.Y: [название]

📋 План выполнения:
- [что сделаем]

🧪 Тестирование:
- [как проверим]

✅ Коммит: "[message]"

Начинаем? (ДА/НЕТ)
```

**После задачи:**

```
✅ Checkpoint X.Y выполнен!

📦 Создано/изменено:
- [файлы]

🧪 Тестирование:
- [результаты]

💾 Коммит: "[message]"

Переходим к следующему Checkpoint? (ДА/НЕТ)
```

**При ошибках:**

```
⚠️ Ошибка в тестировании:
[описание]

🔧 Исправление:
[что сделаю]

Исправляем?
```

## 11.2 Правила общения

1. **Всегда спрашивать** перед началом задачи
2. **Показывать результаты** тестирования
3. **Не предполагать** - уточнять если не уверен
4. **Краткость** - по делу, без воды
5. **Структура** - использовать emoji для читабельности

---

# 12. Итоговый Checklist перед началом ЛЮБОЙ задачи

```
☐ Прочитал ROADMAP.md - понимаю что делать
☐ Проверил что предыдущие задачи выполнены
☐ Написал подробный план задачи
☐ Показал план пользователю
☐ Получил подтверждение "ДА"

Только после всех ☑ - начинаю выполнение!
```

---

# 🎯 Финальное правило

**При ЛЮБОЙ неясности - спрашивать пользователя, а не предполагать!**

Лучше лишний раз спросить, чем сделать неправильно.

---

# Версия документа: 1.0

Создан: 2025-11-01
Проект: PhotoWite (Photo Polling Mobile App)
Стек: Expo SDK 54 + Fastify + Prisma + PostgreSQL
