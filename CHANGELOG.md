# Changelog

## [Unreleased] - 2025-11-02

### Added
- **Mobile App - Phone Auth Integration** (Checkpoint 2 ✅)
  - API client with axios and AsyncStorage for token management
  - TypeScript types for all API endpoints (lib/apiTypes.ts)
  - Auth context with login/logout/auto-login functionality
  - Phone input screen with Russian format validation (+7XXXXXXXXXX)
  - 6-digit code verification screen with auto-submit
  - Protected routes with auth check and redirect
  - Profile screen integrated with real user data
  - JWT token persistence across app restarts
  - Loading states during auth checks
  - Environment configuration (.env, app.json)
  - Dependencies: axios, @react-native-async-storage/async-storage
  - Status: **INTEGRATED, READY FOR TESTING**

- **MinIO S3-Compatible Storage** (Checkpoint 1.2 ✅)
  - MinIO service added to Docker Compose (ports 9000 API, 9001 Web UI)
  - AWS SDK for S3-compatible operations (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
  - Upload service with presigned URL generation for direct client uploads
  - Automatic bucket creation on startup
  - Image type validation (JPEG, PNG, WebP)
  - File size limit: 10MB
  - Endpoints:
    - `POST /api/upload/presigned-url` - Get presigned URL for upload (5min expiration)
    - `DELETE /api/upload/:key` - Delete uploaded file
  - Environment variables: `MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_BUCKET`, `MINIO_USE_SSL`
  - Status: **TESTED AND WORKING**

- **SMS.RU Integration** (Checkpoint 1.1 ✅)
  - Integrated SMS.RU API for phone verification
  - Axios HTTP client for API requests
  - Test mode support (`SMS_RU_TEST_MODE=true`) to avoid balance consumption
  - Graceful fallback to console logging if API not configured
  - Environment variables: `SMS_RU_API_ID`, `SMS_RU_TEST_MODE`
  - Maintains dev mode with fixed code `111111` for development

## [Version 0.1.0] - 2025-11-01

### Backend Testing Results

#### ✅ Environment Setup
- **PostgreSQL Database**: Successfully started via Docker Compose
- **Dependencies**: All npm packages installed (158 packages)
- **Prisma Migrations**: Database schema applied successfully
- **Development Server**: Running on http://localhost:3000

#### ✅ Authentication Endpoints
- `POST /api/auth/send-code` - Send verification code to phone
  - Dev mode uses fixed code: `111111`
  - Production will use random 6-digit code
  - Status: **PASSED**

- `POST /api/auth/verify` - Verify code and get JWT token
  - Successfully creates new user on first login
  - Returns valid JWT token with 7-day expiration
  - Status: **PASSED**

- `GET /api/auth/me` - Get current user info
  - Returns user profile with phone, username, avatar, XP, level
  - Requires Bearer token authentication
  - Status: **PASSED**

#### ✅ Polls Endpoints
- `POST /api/polls` - Create new poll
  - Required fields: title, category, options[]
  - Optional fields: imageUrl, endsAt
  - Returns full poll object with options
  - Status: **PASSED**

- `GET /api/polls` - List all polls
  - Supports filtering by category, sort, status, isOfficial
  - Includes vote/favorite counts
  - Status: **PASSED**

- `GET /api/polls/:id` - Get specific poll
  - Returns poll with options and creator info
  - Includes hasVoted flag
  - Status: **PASSED**

#### ✅ Votes Endpoints
- `POST /api/votes` - Vote on poll option
  - Required fields: pollId, optionId
  - Awards XP to user (+10 XP)
  - Updates vote counts correctly
  - Status: **PASSED**

- `GET /api/votes/history` - Get voting history
  - Returns all votes with poll details
  - Includes selected option info
  - Status: **PASSED**

#### ✅ Favorites Endpoints
- `POST /api/favorites` - Add poll to favorites
  - Required field: pollId (in request body)
  - Status: **PASSED**

- `GET /api/favorites` - List favorite polls
  - Returns full poll objects
  - Status: **PASSED**

- `GET /api/favorites/:pollId/check` - Check if favorited
  - Returns {isFavorited: boolean}
  - Status: **PASSED**

- `DELETE /api/favorites/:pollId` - Remove from favorites
  - Status: **PASSED**

#### ✅ Profile Endpoints
- `GET /api/profile` - Get user profile
  - Returns XP, level, stats (polls created, votes given/received)
  - Status: **PASSED**

- `PATCH /api/profile` - Update profile
  - Update username and/or avatar
  - Status: **PASSED**

- `GET /api/profile/leaderboard` - Get top users
  - Sorted by XP descending
  - Includes rank number
  - Status: **PASSED**

- `GET /api/profile/rank` - Get user's rank
  - Returns current rank position
  - Status: **PASSED**

#### ✅ Gamification System
- **XP Rewards Verified**:
  - Creating poll: +50 XP
  - Voting on poll: +10 XP
  - Receiving vote: +5 XP (to poll creator)
  - Total XP in test: 65 XP ✓

- **Level System**: Working (currently Level 1 with 65 XP)
- **Leaderboard**: Correctly ranks users by XP

### Added
- Backend API with Fastify + Prisma + PostgreSQL
- Phone-based authentication with JWT
- Poll creation and management
- Voting system with XP rewards
- Favorites system
- User profiles and leaderboard
- Docker Compose for PostgreSQL
- EAS Build configuration for Expo app

### Changed
- Updated pino-pretty to ^11.0.0 (compatibility fix)
- Set fixed verification code for development mode (111111)

### Infrastructure
- **Database**: PostgreSQL 16 (Docker)
- **ORM**: Prisma 6.5.0
- **Server**: Fastify 5.2.0
- **Authentication**: JWT with 7-day expiration

### Known Issues
None - all endpoints tested and working correctly.

### Next Steps
See ROADMAP.md for integration plan with mobile frontend.
