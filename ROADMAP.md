# ROADMAP - PhotoWite (Photo Polling Mobile App)

## Принципы работы

1. **Чекпоинты** - каждый чекпоинт это завершенная функциональная единица
2. **Тестирование** - после каждой задачи обязательное тестирование
3. **Коммиты** - после успешного теста делаем git commit
4. **История** - вся история с первой строки кода
5. **Cleanup** - удаляем тестовые данные после проверки

---

# CHECKPOINT 0: Текущее состояние ✅

**Статус:** ЗАВЕРШЕН

## Выполнено

### 0.1 Git и структура проекта ✅
- ✅ Git репозиторий инициализирован
- ✅ Структура проекта создана (app/, backend/)
- ✅ .gitignore настроен
- ✅ Коммиты: Initial commit, app implementation, backend setup

### 0.2 Backend (Fastify + Prisma + PostgreSQL) ✅
- ✅ Backend структура создана
- ✅ package.json с зависимостями (Fastify, Prisma, JWT)
- ✅ .env.example с переменными окружения
- ✅ Структура: controllers, services, routes, middleware, lib, types
- ✅ PostgreSQL 16 через Docker Compose
- ✅ Prisma миграции применены

### 0.3 Frontend Mobile (Expo SDK 54) ✅
- ✅ Expo app инициализирован
- ✅ React Navigation настроен (tabs)
- ✅ Базовая структура: app/(tabs), components/
- ✅ TypeScript конфигурация
- ✅ EAS Build настроен

### 0.4 Backend API - Все endpoints реализованы ✅
**Auth:**
- ✅ POST /api/auth/send-code - отправка кода верификации
- ✅ POST /api/auth/verify - проверка кода, получение JWT
- ✅ GET /api/auth/me - текущий пользователь

**Polls:**
- ✅ POST /api/polls - создание опроса
- ✅ GET /api/polls - список опросов с фильтрами
- ✅ GET /api/polls/:id - детали опроса

**Votes:**
- ✅ POST /api/votes - голосование
- ✅ GET /api/votes/history - история голосований

**Favorites:**
- ✅ POST /api/favorites - добавить в избранное
- ✅ GET /api/favorites - список избранного
- ✅ GET /api/favorites/:pollId/check - проверка статуса
- ✅ DELETE /api/favorites/:pollId - удалить из избранного

**Profile:**
- ✅ GET /api/profile - профиль с XP/уровнем
- ✅ PATCH /api/profile - обновление профиля
- ✅ GET /api/profile/leaderboard - таблица лидеров
- ✅ GET /api/profile/rank - позиция в рейтинге

### 0.5 Gamification система ✅
- ✅ XP начисление (+50 за создание опроса, +10 за голос, +5 получателю голоса)
- ✅ Система уровней (level calculation)
- ✅ Leaderboard с сортировкой по XP

**Результат:** Backend полностью функционален, все endpoints протестированы через curl ✅

---

# CHECKPOINT 1: Внешние интеграции - Phone Auth & Image Storage

**Цель:** Интегрировать SMS сервис для реальной верификации телефона и облачное хранилище для изображений

## Задачи

### 1.1 SMS интеграция (SMS.RU) ✅

**Внешний сервис:** SMS.RU (российский сервис)

- ✅ Установить `axios` package в backend
- ✅ Обновить `auth.service.ts`:
  - Интеграция SMS.RU API (https://sms.ru/sms/send)
  - Поддержка тестового режима (test=1) без расхода баланса
  - Graceful fallback на консольный вывод если API не настроен
  - Оставить dev mode с фиксированным кодом 111111
  - Production mode с реальной отправкой SMS
- ✅ Добавить env переменные: `SMS_RU_API_ID`, `SMS_RU_TEST_MODE`
- ✅ Обработка ошибок отправки SMS с fallback
- ✅ Коммит: `feat: Add SMS.RU integration for phone verification`

**Как получить API ID:** https://sms.ru/?panel=api

**Альтернативы:** SMSC.RU, Vonage (Nexmo), Twilio

### 1.2 Image Storage интеграция (MinIO)

**Self-hosted сервис:** MinIO (S3-compatible storage)

- [ ] Добавить MinIO в `docker-compose.yml`:
  - MinIO server (порт 9000)
  - MinIO console (порт 9001)
  - Создать volume для данных
  - Настроить сеть с backend и PostgreSQL
- [ ] Установить `@aws-sdk/client-s3` для работы с MinIO (S3-compatible API)
- [ ] Создать `backend/src/services/upload.service.ts`:
  - `generatePresignedUrl(filename, contentType)` - для прямого upload с клиента
  - `uploadImage(file)` - для upload через backend (опционально)
  - `deleteImage(key)` - удаление изображения
  - Инициализация bucket при старте
- [ ] Endpoint: `POST /api/upload/presigned-url` - генерация presigned URL для upload
- [ ] Endpoint: `DELETE /api/upload/:key` - удаление изображения (admin/creator only)
- [ ] Добавить env переменные:
  - `MINIO_ENDPOINT=localhost`
  - `MINIO_PORT=9000`
  - `MINIO_ACCESS_KEY=minioadmin`
  - `MINIO_SECRET_KEY=minioadmin`
  - `MINIO_BUCKET=photowite`
  - `MINIO_USE_SSL=false` (для локальной разработки)
- [ ] Коммит: `feat: Add MinIO S3-compatible storage integration`

**Преимущества MinIO:**
- Self-hosted (локальный Docker контейнер)
- S3-compatible API (легко мигрировать на AWS S3 при необходимости)
- Бесплатно
- Web UI для управления (http://localhost:9001)

**Альтернативы для production:** AWS S3, Selectel Cloud Storage, VK Cloud, Yandex Object Storage

### 1.3 Image validation

- [ ] Валидация типов файлов (JPEG, PNG, WebP)
- [ ] Ограничение размера файла (max 5MB)
- [ ] Оптимизация изображений (Sharp library):
  - Resize до максимум 1920x1080
  - Compression
  - WebP conversion
- [ ] Коммит: `Backend: Image validation and optimization`

### 1.4 Update Prisma schema для image URLs

- [ ] Убедиться что `imageUrl` поля поддерживают полные S3 URLs
- [ ] Обновить `Poll.imageUrl` и `PollOption.imageUrl` если нужно
- [ ] Миграция: `alembic revision --autogenerate -m "Update image URL fields for S3"`
- [ ] Коммит: `Backend: Update schema for S3 image URLs`

**Тестирование:**

```bash
# 1. SMS Testing
# Отправить код на реальный номер телефона
curl -X POST http://localhost:3000/api/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone":"+79991234567"}'

# Проверить получение SMS на телефоне
# Проверить код в логах (dev mode) или в SMS (production mode)

# 2. Image Upload Testing
# Получить presigned URL
curl -X POST http://localhost:3000/api/upload/presigned-url \
  -H "Authorization: Bearer TOKEN" \
  -d '{"filename":"test.jpg","contentType":"image/jpeg"}'

# Upload изображение через presigned URL (используя curl или Postman)

# Создать poll с uploaded image URL
curl -X POST http://localhost:3000/api/polls \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title": "Test with real image",
    "category": "lifestyle",
    "imageUrl": "https://s3.amazonaws.com/bucket/image.jpg",
    "options": [...]
  }'

# Проверить что изображение отображается
```

**Результат:** SMS отправка работает, изображения загружаются в S3

---

# CHECKPOINT 2: Mobile App - API Client & Auth Flow ✅

**Статус:** ЗАВЕРШЕН

**Цель:** Интегрировать мобильное приложение с backend API, реализовать phone auth

## Выполнено

### 2.1 API Client setup ✅

- ✅ Установлен `axios` и `@react-native-async-storage/async-storage`
- ✅ Создан `lib/api.ts`:
  - Base URL из env (app.json extra.apiUrl)
  - Axios instance с interceptors для авто-добавления токена
  - JWT token management (AsyncStorage)
  - Error handling с автоматической очисткой токена при 401
  - TypeScript типы для всех endpoints
- ✅ Создан `lib/apiTypes.ts` - типы для API requests/responses
- ✅ Коммит: `feat: Add phone auth integration with backend API (Checkpoint 2)`

### 2.2 Environment variables ✅

- ✅ Создан `.env` файл (добавлен в .gitignore)
- ✅ Создан `.env.example` для документации
- ✅ `EXPO_PUBLIC_API_URL=http://localhost:3000/api`
- ✅ `EXPO_PUBLIC_S3_BUCKET=photowite`
- ✅ Использован `expo-constants` для доступа к env
- ✅ Добавлен apiUrl в app.json extra config

### 2.3 Auth context & storage ✅

- ✅ Создан `contexts/AuthContext.tsx`:
  - `user` state (User | null)
  - `isAuthenticated` флаг
  - `isLoading` state для проверки токена
  - `login(phone, code)` функция
  - `logout()` функция
  - `refreshUser()` функция
- ✅ AsyncStorage для persist токена
- ✅ Auto-login при запуске приложения (checkAuth в useEffect)
- ✅ AuthProvider обернул весь app в app/_layout.tsx

### 2.4 Phone auth screens ✅

- ✅ Создан `app/auth/phone-input.tsx`:
  - Input для номера телефона с auto-format
  - Валидация формата (+7XXXXXXXXXX)
  - Кнопка "Получить код"
  - Вызов `POST /api/auth/send-code`
  - Navigation на code-verification экран с параметром phone
  - Dark theme дизайн с BrandColors
- ✅ Создан `app/auth/code-verification.tsx`:
  - 6-значный код input с auto-submit
  - Кнопка "Подтвердить"
  - Вызов `POST /api/auth/verify`
  - Сохранение JWT токена через AuthContext
  - Navigation на главный экран после успешной верификации
  - Кнопка "Отправить код повторно"
  - Кнопка "Изменить номер телефона"
  - Hint для dev mode (код: 111111)
- ✅ Создан `app/auth/_layout.tsx` для auth роутов

### 2.5 Protected routes ✅

- ✅ Обернут tabs navigation в auth check (app/(tabs)/_layout.tsx)
- ✅ Редирект на `/` если нет токена
- ✅ Редирект на `/(tabs)` если уже залогинен (app/index.tsx)
- ✅ Отображение loading state при проверке токена
- ✅ Обновлен app/index.tsx для редиректа авторизованных пользователей
- ✅ Обновлен app/(tabs)/profile.tsx:
  - Интеграция с реальными данными пользователя
  - Кнопка "Выйти" с вызовом logout()
  - Avatar placeholder с инициалами
  - XP прогресс с расчетом уровней

**Тестирование:**

```bash
# 1. Запустить мобильное приложение
npx expo start

# 2. Пройти flow авторизации:
# - Ввести номер телефона
# - Получить SMS с кодом (или использовать 111111 в dev mode)
# - Ввести код
# - Проверить что токен сохранен

# 3. Перезапустить приложение
# Проверить что автоматически залогинен (токен из AsyncStorage)

# 4. Выйти из аккаунта
# Проверить что редиректит на phone-input
```

**Результат:** Phone auth работает в мобильном приложении

---

# CHECKPOINT 3: Mobile App - Feed Screen (Home)

**Цель:** Главный экран с лентой опросов

## Задачи

### 3.1 React Query setup

- [ ] Установить `@tanstack/react-query`
- [ ] Создать `lib/queryClient.ts` - Query client configuration
- [ ] Обернуть app в `QueryClientProvider`
- [ ] Коммит: `Mobile: React Query setup`

### 3.2 API hooks для polls

- [ ] Создать `hooks/usePolls.ts`:
  - `usePolls(filters)` - список опросов с фильтрами
  - `usePoll(id)` - детали опроса
  - `useCreatePoll(data)` - создание опроса (mutation)
  - `useVote(pollId, optionId)` - голосование (mutation)
  - `useAddFavorite(pollId)` - добавить в избранное (mutation)
  - `useRemoveFavorite(pollId)` - удалить из избранного (mutation)
- [ ] Коммит: `Mobile: Polls API hooks`

### 3.3 Poll card component

- [ ] Создать `components/PollCard.tsx`:
  - Заголовок опроса
  - Категория badge
  - Изображение опроса (если есть)
  - 2 варианта ответа с изображениями
  - Кнопки голосования (если не проголосовал)
  - Результаты голосования (если проголосовал) - процент, прогресс-бары
  - Кнопка "Favorite" (звездочка)
  - Информация о создателе (avatar, username)
  - XP badge (сколько получит за голос)
  - Дата создания
- [ ] Адаптивный дизайн
- [ ] Анимации при голосовании
- [ ] Коммит: `Mobile: Poll card component`

### 3.4 Home feed screen

- [ ] Обновить `app/(tabs)/index.tsx`:
  - FlatList с опросами
  - Pull to refresh
  - Infinite scroll (load more)
  - Фильтры (по категории, по статусу)
  - Sorting (new, popular, trending)
  - Empty state (когда нет опросов)
  - Loading skeleton
- [ ] Коммит: `Mobile: Home feed screen`

### 3.5 Poll detail screen

- [ ] Создать `app/poll/[id].tsx`:
  - Полная информация об опросе
  - Большие изображения вариантов
  - Детальные результаты голосования
  - Комментарии (опционально для будущего)
  - Share кнопка (опционально)
- [ ] Коммит: `Mobile: Poll detail screen`

**Тестирование:**

```bash
# 1. Создать несколько опросов через backend
# С разными категориями, изображениями

# 2. Открыть Home feed
# Проверить что опросы отображаются

# 3. Проголосовать за опцию
# Проверить что результаты обновились
# Проверить что XP начислен (проверить в профиле)

# 4. Добавить опрос в избранное
# Проверить что звездочка изменилась

# 5. Pull to refresh
# Проверить что список обновился

# 6. Scroll вниз для load more
# Проверить pagination
```

**Результат:** Главный экран с опросами работает, голосование работает

---

# CHECKPOINT 4: Mobile App - Create Poll Screen

**Цель:** Экран создания нового опроса с upload изображений

## Задачи

### 4.1 Image picker integration

- [ ] Установить `expo-image-picker`
- [ ] Создать `components/ImagePicker.tsx`:
  - Кнопка выбора изображения
  - Выбор из галереи или камеры
  - Превью выбранного изображения
  - Кнопка удаления выбранного изображения
- [ ] Коммит: `Mobile: Image picker component`

### 4.2 Image upload service

- [ ] Создать `lib/uploadImage.ts`:
  - Получение presigned URL от backend
  - Upload изображения на S3 через presigned URL
  - Progress tracking
  - Error handling
- [ ] Коммит: `Mobile: Image upload service`

### 4.3 Create poll screen

- [ ] Обновить `app/(tabs)/create.tsx`:
  - Input для заголовка опроса
  - Dropdown выбора категории (lifestyle, technology, food, travel, entertainment, sports)
  - Image picker для главного изображения опроса (опционально)
  - 2 секции для вариантов ответа:
    - Text input для текста варианта
    - Image picker для изображения варианта (обязательно)
  - Кнопка "Create Poll"
  - Валидация формы (все поля обязательны)
  - Loading state при создании
  - Прогресс upload изображений
- [ ] Использовать `react-hook-form` для управления формой
- [ ] Коммит: `Mobile: Create poll screen`

### 4.4 Poll creation flow

- [ ] При нажатии "Create Poll":
  1. Валидация формы
  2. Upload всех изображений на S3 (параллельно)
  3. Получение URLs изображений
  4. POST запрос на `/api/polls` с URLs
  5. Success notification (+50 XP earned!)
  6. Очистка формы
  7. Navigation на Home feed или на созданный poll
- [ ] Error handling:
  - Если upload изображения упал - показать ошибку
  - Если создание poll упало - показать ошибку
  - Retry механизм
- [ ] Коммит: `Mobile: Poll creation flow`

**Тестирование:**

```bash
# 1. Открыть Create Poll screen
# 2. Заполнить все поля:
#    - Заголовок: "What's better?"
#    - Категория: lifestyle
#    - Выбрать 2 изображения для вариантов (из галереи)
#    - Ввести тексты вариантов: "Option A", "Option B"

# 3. Нажать Create Poll
# Проверить что изображения загружаются (progress bar)
# Проверить что poll создался

# 4. Открыть Home feed
# Проверить что новый poll отображается

# 5. Проверить профиль
# Проверить что XP увеличился на +50
```

**Результат:** Создание опроса с изображениями работает

---

# CHECKPOINT 5: Mobile App - Profile & Favorites

**Цель:** Экран профиля с статистикой и избранное

## Задачи

### 5.1 Profile API hooks

- [ ] Создать `hooks/useProfile.ts`:
  - `useProfile()` - получение профиля
  - `useUpdateProfile(data)` - обновление профиля (mutation)
  - `useLeaderboard()` - таблица лидеров
  - `useUserRank()` - позиция пользователя
- [ ] Коммит: `Mobile: Profile API hooks`

### 5.2 Profile screen

- [ ] Обновить `app/(tabs)/profile.tsx`:
  - Avatar (с возможностью обновления через image picker)
  - Username (с возможностью редактирования)
  - Phone number (read-only)
  - XP и уровень (большой badge)
  - Progress bar до следующего уровня
  - Статистика:
    - Опросов создано
    - Голосов отдано
    - Голосов получено
    - В избранном
  - Кнопка "Edit Profile"
  - Кнопка "Logout"
- [ ] Коммит: `Mobile: Profile screen`

### 5.3 Edit profile modal

- [ ] Создать `components/EditProfileModal.tsx`:
  - Input для username
  - Image picker для avatar
  - Upload avatar на S3
  - Кнопка "Save"
  - Кнопка "Cancel"
- [ ] Коммит: `Mobile: Edit profile modal`

### 5.4 Favorites screen

- [ ] Создать новый tab или секцию в Profile
- [ ] Создать `app/(tabs)/favorites.tsx` (или секция внутри profile):
  - Список избранных опросов
  - Использовать тот же `PollCard` компонент
  - Empty state если нет избранного
  - Swipe to delete (удалить из избранного)
- [ ] Коммит: `Mobile: Favorites screen`

### 5.5 Leaderboard screen

- [ ] Создать `app/leaderboard.tsx`:
  - Список топ пользователей
  - Позиция в рейтинге (1, 2, 3 с иконками медалей)
  - Avatar, username, XP
  - Highlight текущего пользователя
  - Scroll to current user кнопка
- [ ] Коммит: `Mobile: Leaderboard screen`

**Тестирование:**

```bash
# 1. Открыть Profile screen
# Проверить что статистика отображается корректно

# 2. Нажать Edit Profile
# Обновить username
# Загрузить новый avatar
# Сохранить
# Проверить что изменения отобразились

# 3. Открыть Favorites
# Проверить что избранные опросы отображаются
# Swipe to delete один опрос
# Проверить что удалился

# 4. Открыть Leaderboard
# Проверить что пользователи отсортированы по XP
# Проверить что текущий пользователь выделен
```

**Результат:** Профиль, редактирование, избранное, leaderboard работают

---

# CHECKPOINT 6: Mobile App - Filters & Search

**Цель:** Фильтрация и поиск опросов

## Задачи

### 6.1 Filter component

- [ ] Создать `components/FilterSheet.tsx`:
  - Bottom sheet с фильтрами
  - Фильтр по категории (чекбоксы)
  - Фильтр по статусу (active, completed)
  - Сортировка (new, popular, trending)
  - Фильтр "Only official polls"
  - Кнопка "Apply"
  - Кнопка "Reset"
- [ ] Использовать `@gorhom/bottom-sheet` библиотеку
- [ ] Коммит: `Mobile: Filter bottom sheet`

### 6.2 Search functionality

- [ ] Добавить Search bar в Home feed
- [ ] Поиск по заголовку опроса
- [ ] Debounced search (300ms)
- [ ] Clear search кнопка
- [ ] Коммит: `Mobile: Search functionality`

### 6.3 Backend search support

- [ ] Обновить `GET /api/polls` endpoint:
  - Добавить query параметр `search`
  - Фильтрация по `title` (case-insensitive LIKE)
- [ ] Коммит: `Backend: Search polls by title`

**Тестирование:**

```bash
# 1. Открыть Home feed
# Нажать на кнопку фильтров

# 2. Выбрать категорию "lifestyle"
# Применить
# Проверить что отображаются только опросы lifestyle

# 3. Использовать search bar
# Ввести часть заголовка опроса
# Проверить что результаты фильтруются

# 4. Сбросить фильтры
# Проверить что все опросы отображаются
```

**Результат:** Фильтрация и поиск работают

---

# CHECKPOINT 7: Mobile App - Notifications (Push)

**Цель:** Push notifications для важных событий

**Внешний сервис:** Expo Push Notifications (бесплатно) или Firebase Cloud Messaging

## Задачи

### 7.1 Expo Push Notifications setup

- [ ] Установить `expo-notifications`
- [ ] Настроить permissions
- [ ] Получение push token при логине
- [ ] Отправка push token на backend: `POST /api/users/push-token`
- [ ] Коммит: `Mobile: Expo push notifications setup`

### 7.2 Backend push notifications

- [ ] Добавить поле `pushToken` в User model
- [ ] Endpoint: `POST /api/users/push-token` - сохранение push token
- [ ] Установить `expo-server-sdk` в backend
- [ ] Создать `backend/src/services/notification.service.ts`:
  - `sendPushNotification(userId, title, body, data)`
  - `notifyPollCreatorOnVote(pollId, voterId)` - уведомить создателя опроса о новом голосе
  - `notifyOnNewPollInCategory(category)` - уведомить подписчиков категории (опционально)
- [ ] Коммит: `Backend: Push notifications service`

### 7.3 Notification triggers

- [ ] При голосовании:
  - Отправить push создателю опроса: "Someone voted on your poll!"
- [ ] При достижении нового уровня:
  - Отправить push пользователю: "Congratulations! You reached level X!"
- [ ] Опционально: еженедельный дайджест
- [ ] Коммит: `Backend: Notification triggers`

### 7.4 Handle notifications в app

- [ ] Обработка notification при открытии app
- [ ] Navigation на соответствующий poll при тапе на notification
- [ ] Отображение badge с количеством непрочитанных
- [ ] Коммит: `Mobile: Handle push notifications`

**Тестирование:**

```bash
# 1. Залогиниться на устройстве
# Проверить что push token отправлен на backend

# 2. Создать опрос с Account A
# Проголосовать с Account B
# Проверить что Account A получил push notification

# 3. Тапнуть на notification
# Проверить что открывается опрос

# 4. Набрать достаточно XP для нового уровня
# Проверить что пришло уведомление о новом уровне
```

**Результат:** Push notifications работают

---

# CHECKPOINT 8: Polish & UX Improvements

**Цель:** Улучшить UI/UX, добавить анимации, исправить баги

## Задачи

### 8.1 Animations

- [ ] Установить `react-native-reanimated`
- [ ] Добавить анимации:
  - Fade in для poll cards
  - Slide in для bottom sheets
  - Scale animation при голосовании
  - Progress bar animation для результатов голосования
  - XP badge появление с bounce effect
- [ ] Коммит: `Mobile: Animations`

### 8.2 Haptic feedback

- [ ] Установить `expo-haptics`
- [ ] Добавить haptic feedback:
  - При голосовании (success vibration)
  - При добавлении в избранное
  - При создании опроса
  - При ошибках (error vibration)
- [ ] Коммит: `Mobile: Haptic feedback`

### 8.3 Loading states

- [ ] Skeleton loaders для всех списков
- [ ] Shimmer effect для изображений
- [ ] Loading spinners для кнопок
- [ ] Коммит: `Mobile: Loading states`

### 8.4 Error handling

- [ ] Toast notifications для ошибок
- [ ] Retry кнопки
- [ ] Offline mode handling (показать "No internet" state)
- [ ] Коммит: `Mobile: Error handling`

### 8.5 Accessibility

- [ ] Screen reader support
- [ ] High contrast mode
- [ ] Font scaling support
- [ ] Коммит: `Mobile: Accessibility improvements`

### 8.6 Performance optimization

- [ ] Мemoization компонентов
- [ ] Image caching (`expo-image`)
- [ ] FlatList optimization (windowSize, removeClippedSubviews)
- [ ] Reduce re-renders
- [ ] Коммит: `Mobile: Performance optimization`

**Тестирование:**

```bash
# Полное тестирование всех экранов:
# - Проверить анимации на всех экранах
# - Проверить haptic feedback
# - Проверить loading states
# - Проверить error handling (отключить backend)
# - Проверить offline mode
# - Проверить accessibility (включить screen reader)
# - Проверить производительность (React DevTools Profiler)
```

**Результат:** UI/UX улучшен, анимации добавлены, баги исправлены

---

# CHECKPOINT 9: Testing & Quality Assurance

**Цель:** Написать тесты, провести QA

## Задачи

### 9.1 Backend unit tests

- [ ] Установить `vitest` или `jest`
- [ ] Тесты для services:
  - `auth.service.test.ts`
  - `polls.service.test.ts`
  - `votes.service.test.ts`
- [ ] Тесты для utilities:
  - JWT functions
  - XP calculation
- [ ] Коммит: `Backend: Unit tests`

### 9.2 Backend integration tests

- [ ] Тесты для API endpoints:
  - Auth flow
  - Poll CRUD
  - Voting flow
  - Favorites flow
- [ ] Использовать test database
- [ ] Коммит: `Backend: Integration tests`

### 9.3 Mobile component tests

- [ ] Установить `@testing-library/react-native`
- [ ] Тесты для компонентов:
  - `PollCard.test.tsx`
  - `ImagePicker.test.tsx`
  - `FilterSheet.test.tsx`
- [ ] Snapshot tests
- [ ] Коммит: `Mobile: Component tests`

### 9.4 E2E tests (опционально)

- [ ] Установить `detox` для E2E testing
- [ ] Тесты для основных flow:
  - Auth flow
  - Create poll flow
  - Vote flow
- [ ] Коммит: `Mobile: E2E tests`

### 9.5 Manual QA

- [ ] Тестирование на iOS устройстве
- [ ] Тестирование на Android устройстве
- [ ] Тестирование на разных размерах экранов
- [ ] Баг фиксы после QA
- [ ] Коммит: `Fix: QA bugs`

**Тестирование:**

```bash
# Backend tests
cd backend
npm test

# Mobile tests
cd ../
npm test

# E2E tests (если настроены)
detox test
```

**Результат:** Тесты написаны, QA пройден, баги исправлены

---

# CHECKPOINT 10: Production Deployment

**Цель:** Деплой backend и сборка mobile app для production

## Задачи

### 10.1 Backend deployment

**Платформа:** Railway, DigitalOcean, AWS, или Render

- [ ] Выбрать хостинг
- [ ] Настроить production environment variables:
  - `DATABASE_URL` (managed PostgreSQL)
  - `JWT_SECRET` (random strong secret)
  - `TWILIO_*` credentials
  - `AWS_*` credentials для S3
- [ ] Настроить CI/CD (GitHub Actions):
  - Auto-deploy на push в main
  - Run tests перед deploy
- [ ] Настроить SSL сертификат
- [ ] Настроить custom domain (опционально)
- [ ] Коммит: `Production: Backend deployment`

### 10.2 Database migration на production

- [ ] Создать production PostgreSQL database (managed)
- [ ] Запустить Prisma migrations на production
- [ ] Создать seed data (опционально):
  - Несколько тестовых опросов
  - Официальные опросы
- [ ] Коммит: `Production: Database setup`

### 10.3 Mobile app build (iOS)

- [ ] Настроить Apple Developer account
- [ ] Настроить app identifier в Apple Developer
- [ ] Создать provisioning profiles
- [ ] Настроить `eas.json` для production build:
  - `ios.bundleIdentifier`
  - App Store credentials
- [ ] Build: `eas build --platform ios --profile production`
- [ ] Submit на App Store: `eas submit --platform ios`
- [ ] Заполнить App Store listing:
  - Название, описание, keywords
  - Screenshots (iPhone и iPad)
  - Privacy policy URL
- [ ] Коммит: `Production: iOS build and submit`

### 10.4 Mobile app build (Android)

- [ ] Настроить Google Play Console account
- [ ] Создать app в Google Play Console
- [ ] Настроить `eas.json` для Android production build:
  - `android.package`
  - Keystore credentials
- [ ] Build: `eas build --platform android --profile production`
- [ ] Submit на Google Play: `eas submit --platform android`
- [ ] Заполнить Google Play listing:
  - Название, описание, keywords
  - Screenshots (phone и tablet)
  - Privacy policy URL
- [ ] Коммит: `Production: Android build and submit`

### 10.5 Monitoring & Analytics

**Внешние сервисы:** Sentry (error tracking), Mixpanel/Amplitude (analytics)

- [ ] Установить Sentry в backend и mobile app
- [ ] Настроить error tracking
- [ ] Установить analytics SDK (Mixpanel или Amplitude)
- [ ] Отслеживание событий:
  - User signed up
  - Poll created
  - Vote submitted
  - Favorite added
  - Profile updated
- [ ] Настроить alerts для критических ошибок
- [ ] Коммит: `Production: Monitoring and analytics`

### 10.6 Privacy Policy & Terms of Service

- [ ] Написать Privacy Policy
- [ ] Написать Terms of Service
- [ ] Разместить на отдельном сайте или в app
- [ ] Добавить ссылки в app settings
- [ ] Коммит: `Production: Privacy Policy and ToS`

**Тестирование:**

```bash
# 1. Проверить production backend
curl https://api.photowite.com/health

# 2. Проверить все endpoints на production

# 3. Установить TestFlight build (iOS) или Internal Testing (Android)
# Полное тестирование на production данных

# 4. Проверить analytics events в dashboard

# 5. Проверить Sentry errors
```

**Результат:** Backend задеплоен, mobile apps поданы на App Store и Google Play

---

# CHECKPOINT 11: Post-Launch Improvements

**Цель:** Дополнительные фичи после запуска

## Фичи для будущих версий

### 11.1 Social features

- [ ] Comments на опросы
- [ ] Replies на комментарии
- [ ] Share опросы (deep linking)
- [ ] Follow/unfollow пользователей
- [ ] Feed from followed users
- [ ] Коммит: `Feature: Social features`

### 11.2 Advanced gamification

- [ ] Achievements/Badges система
- [ ] Daily challenges
- [ ] Streak система (голосование каждый день)
- [ ] Rewards за streak
- [ ] Коммит: `Feature: Advanced gamification`

### 11.3 Moderation tools

- [ ] Report опросы/комментарии
- [ ] Admin moderation dashboard (web)
- [ ] Auto-moderation (AI для inappropriate content)
- [ ] Ban/suspend пользователей
- [ ] Коммит: `Feature: Moderation tools`

### 11.4 Analytics dashboard

- [ ] Analytics для создателей опросов:
  - Views count
  - Votes breakdown
  - Demographics (age, location - если собираем)
  - Engagement metrics
- [ ] Export analytics data
- [ ] Коммит: `Feature: Analytics dashboard`

### 11.5 Premium features

- [ ] Premium subscription (in-app purchases):
  - Create unlimited polls (free users limited to X per day)
  - Advanced analytics
  - No ads (если будут)
  - Custom themes
  - Priority support
- [ ] Установить `expo-in-app-purchases`
- [ ] Backend subscription management
- [ ] Коммит: `Feature: Premium subscription`

### 11.6 Web version

- [ ] Next.js web app для просмотра опросов
- [ ] SEO optimization для опросов
- [ ] Share на social media с preview
- [ ] Коммит: `Feature: Web version`

---

# Правила коммитов

## Формат

```
<type>: <subject>

<body> (опционально)
```

## Types

- `feat` - новая фича
- `fix` - исправление бага
- `refactor` - рефакторинг
- `test` - тесты
- `docs` - документация
- `style` - форматирование
- `chore` - прочее (зависимости и т.д.)

## Примеры

```
feat: Add Twilio SMS integration for phone verification

Integrated Twilio API for sending real SMS verification codes.
Dev mode still uses fixed code 111111 for testing.

---

fix: Poll card image not loading

Fixed issue with S3 image URLs not displaying correctly
due to CORS configuration.

---

test: Add unit tests for XP calculation
```

---

# Итого чекпоинтов: 11

**MVP готов:** Checkpoints 0-6 ✅ (текущий: 0 завершен)
**Production ready:** Checkpoints 7-10
**Post-launch:** Checkpoint 11

Каждый чекпоинт = законченная функциональность + тесты + коммит

---

# Внешние интеграции (резюме)

## Обязательные

1. **Twilio SMS** (или аналог) - phone verification
   - Альтернативы: Vonage, AWS SNS, Firebase Phone Auth

2. **AWS S3** (или аналог) - image storage
   - Альтернативы: Cloudflare R2, DigitalOcean Spaces, Supabase Storage

3. **Expo Push Notifications** - push notifications
   - Альтернативы: Firebase Cloud Messaging

4. **Managed PostgreSQL** - production database
   - Варианты: Railway, DigitalOcean, AWS RDS, Supabase

## Опциональные

5. **Sentry** - error tracking
6. **Mixpanel/Amplitude** - analytics
7. **App Store / Google Play** - distribution
8. **Stripe** (для premium features в будущем)

---

# Текущий статус

**✅ CHECKPOINT 0: Завершен**
- Backend API полностью работает
- Базовый mobile UI создан
- Все endpoints протестированы

**🔄 Следующий шаг: CHECKPOINT 1**
- Интеграция Twilio SMS
- Интеграция AWS S3
- Настройка image upload
