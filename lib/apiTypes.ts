// API Response Types

export interface User {
  id: string
  email: string
  phone: string | null
  username: string | null
  avatar: string | null
  xp: number
  level: number
  createdAt: string
}

export interface PollOption {
  id: string
  pollId: string
  text: string
  imageUrl: string | null
  voteCount: number
  order: number
}

export interface PollCreator {
  id: string
  username: string | null
  email?: string
  avatar: string | null
  level?: number
  isFollowing?: boolean
}

export interface Poll {
  id: string
  title: string
  category: string
  imageUrl: string | null
  creatorId: string
  creator?: PollCreator
  options: PollOption[]
  totalVotes: number
  favoritesCount: number
  hasVoted?: boolean
  votedOptionId?: string | null
  isFavorite?: boolean
  isOfficial: boolean
  status: 'active' | 'ended'
  endsAt: string | null
  createdAt: string
}

export interface Vote {
  id: string
  userId: string
  pollId: string
  optionId: string
  poll: Poll
  option: PollOption
  createdAt: string
}

export interface ProfileStats {
  pollsCreated: number
  votesGiven: number
  votesReceived: number
  followers: number
  following: number
}

export interface Profile extends User {
  stats: ProfileStats
}

export interface LeaderboardEntry {
  id: string
  username: string | null
  email?: string
  avatar: string | null
  xp: number
  level: number
  rank: number
}

// API Request Types - Email + Password Auth

export interface RegisterRequest {
  email: string
  password: string
}

export interface RegisterResponse {
  success: boolean
  message: string
  token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  token: string
  user: User
}

/* ==========================================================================
   LEGACY SMS AUTH TYPES - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

export interface SendCodeRequest {
  phone: string
}

export interface SendCodeResponse {
  message: string
}

export interface VerifyCodeRequest {
  phone: string
  code: string
}

export interface VerifyCodeResponse {
  token: string
  user: User
}

========================================================================== */

export interface CreatePollRequest {
  title: string
  category: string
  imageUrl?: string
  options: Array<{
    text: string
    imageUrl?: string
  }>
  endsAt?: string
}

export interface VoteRequest {
  pollId: string
  optionId: string
}

export interface VoteResponse {
  vote: Vote
  xpEarned: number
}

export interface AddFavoriteRequest {
  pollId: string
}

export interface UpdateProfileRequest {
  username?: string
  avatar?: string
}

export interface PresignedUrlRequest {
  filename: string
  contentType: string
  folder?: string
}

export interface PresignedUrlResponse {
  uploadUrl: string
  publicUrl: string
  key: string
  expiresIn: number
}

// API Error Response
export interface ApiError {
  error: string
  message: string
  statusCode: number
}

// Pagination
export interface PaginationParams {
  page?: number
  limit?: number
}

// Poll Filters
export interface PollFilters extends PaginationParams {
  category?: string
  status?: 'active' | 'ended'
  sort?: 'new' | 'popular' | 'trending'
  isOfficial?: boolean
  followingOnly?: boolean
}

// User Profile (public view)
export interface UserProfile {
  id: string
  username: string | null
  email?: string
  avatar: string | null
  level: number
  xp: number
  createdAt: string
  stats: {
    polls: number
    votesGiven: number
    votesReceived: number
    followers: number
    following: number
  }
  isFollowing: boolean
}

// Follow types
export interface FollowUser {
  id: string
  username: string | null
  email?: string
  avatar: string | null
  level: number
  xp: number
}

export interface FollowersResponse {
  followers: FollowUser[]
  total: number
}

export interface FollowingResponse {
  following: FollowUser[]
  total: number
}
