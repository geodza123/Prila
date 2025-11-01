# Photowite Backend API

Backend REST API для приложения голосований Photowite.

## Технологии

- **Fastify** - быстрый веб-фреймворк
- **Prisma** - ORM для работы с БД
- **PostgreSQL** - реляционная база данных
- **JWT** - аутентификация
- **TypeScript** - типизация

## Структура проекта

```
backend/
├── src/
│   ├── controllers/     # Контроллеры (обработка запросов)
│   ├── services/        # Бизнес-логика
│   ├── routes/          # Роуты API
│   ├── middleware/      # Middleware (auth, etc.)
│   ├── lib/             # Утилиты (prisma, jwt)
│   ├── types/           # TypeScript типы
│   └── index.ts         # Точка входа
├── prisma/
│   └── schema.prisma    # Схема БД
├── docker-compose.yml   # Docker конфигурация
└── package.json
```

## Установка

### 1. Установить зависимости

```bash
npm install
```

### 2. Запустить PostgreSQL в Docker

```bash
npm run docker:up
```

### 3. Применить миграции БД

```bash
npm run db:migrate
```

### 4. Запустить сервер в dev режиме

```bash
npm run dev
```

Сервер запустится на `http://localhost:3000`

## Доступные команды

```bash
npm run dev              # Запуск в dev режиме с hot reload
npm run build            # Сборка для продакшена
npm run start            # Запуск собранного приложения
npm run db:generate      # Генерация Prisma Client
npm run db:migrate       # Применить миграции
npm run db:studio        # Открыть Prisma Studio (GUI для БД)
npm run docker:up        # Запустить PostgreSQL
npm run docker:down      # Остановить PostgreSQL
npm run docker:logs      # Посмотреть логи PostgreSQL
```

## API Endpoints

### Authentication

- `POST /api/auth/send-code` - Отправить код подтверждения
- `POST /api/auth/verify` - Проверить код и получить JWT токен
- `GET /api/auth/me` - Получить текущего пользователя (требует auth)

### Polls

- `GET /api/polls` - Список опросов (с фильтрами)
- `GET /api/polls/:id` - Получить опрос по ID
- `POST /api/polls` - Создать опрос (требует auth)
- `GET /api/polls/my` - Мои созданные опросы (требует auth)
- `DELETE /api/polls/:id` - Удалить опрос (требует auth)

### Votes

- `POST /api/votes` - Проголосовать (требует auth)
- `GET /api/votes/history` - История голосований (требует auth)

### Favorites

- `GET /api/favorites` - Избранные опросы (требует auth)
- `POST /api/favorites` - Добавить в избранное (требует auth)
- `DELETE /api/favorites/:pollId` - Удалить из избранного (требует auth)
- `GET /api/favorites/:pollId/check` - Проверить статус (требует auth)

### Profile

- `GET /api/profile` - Профиль пользователя (требует auth)
- `PATCH /api/profile` - Обновить профиль (требует auth)
- `GET /api/profile/leaderboard` - Лидерборд (требует auth)
- `GET /api/profile/rank` - Позиция в рейтинге (требует auth)

## Аутентификация

Все защищенные эндпоинты требуют JWT токен в заголовке:

```
Authorization: Bearer <your-jwt-token>
```

## Переменные окружения

Создайте файл `.env` (можно скопировать из `.env.example`):

```env
DATABASE_URL="postgresql://photowite:photowite123@localhost:5432/photowite"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
```

## База данных

### Схема

- **users** - пользователи
- **polls** - опросы
- **poll_options** - варианты ответов
- **votes** - голоса
- **favorites** - избранное

### Просмотр БД

```bash
npm run db:studio
```

Откроется Prisma Studio на `http://localhost:5555`

## Продакшн

1. Собрать приложение:
```bash
npm run build
```

2. Применить миграции:
```bash
npm run db:migrate:prod
```

3. Запустить:
```bash
npm start
```

## Docker

Для запуска всего приложения в Docker (TODO):

```bash
docker-compose up
```

## TODO

- [ ] Подключить реальную SMS отправку (Twilio, etc.)
- [ ] Добавить Redis для кэширования
- [ ] Добавить rate limiting
- [ ] Добавить загрузку изображений (S3/Cloudinary)
- [ ] Добавить WebSocket для real-time обновлений
- [ ] Добавить систему комментариев
- [ ] Добавить систему уведомлений
