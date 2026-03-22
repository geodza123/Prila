// API Response Types

export interface User {
  id: string
  email: string
  phone: string | null
  username: string | null
  avatar: string | null
  hideEmail: boolean
  xp: number
  level: number
  gender: string | null
  birthDate: string | null
  allowMessages: boolean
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

export interface CommentUser {
  id: string
  username: string | null
  avatar: string | null
  level: number
}

export interface Comment {
  id: string
  text: string
  createdAt: string
  pollId: string
  user: CommentUser
}

export interface PollCreator {
  id: string
  username: string | null
  email?: string
  avatar: string | null
  hideEmail?: boolean
  level?: number
  isFollowing?: boolean
}

export interface Poll {
  id: string
  title: string
  category: string
  imageUrl: string | null
  carouselImages?: string[]
  creatorId: string
  creator?: PollCreator
  options: PollOption[]
  totalVotes: number
  favoritesCount: number
  hasVoted?: boolean
  votedOptionId?: string | null
  votedAt?: string | null
  isFavorite?: boolean
  isOfficial: boolean
  type?: 'poll' | 'quiz'
  correctOptionId?: string | null
  explanation?: string | null
  commentsCount: number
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

export interface ProfileAnalyticsData {
  categoryBreakdown: { category: string; count: number }[]
  weeklyActivity: { date: string; count: number }[]
  bestPoll: { id: string; title: string; votes: number } | null
}

export interface Profile extends User {
  stats: ProfileStats
  analytics?: ProfileAnalyticsData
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
  carouselImages?: string[]
  communityId?: string
  options: Array<{
    text: string
    imageUrl?: string
  }>
  endsAt?: string
  correctOptionIndex?: number
}

export interface VoteRequest {
  pollId: string
  optionId: string
}

export interface VoteResponse {
  vote: Vote
  xpEarned: number
  isCorrect?: boolean
  correctOptionId?: string | null
}

export interface CommentsResponse {
  comments: Comment[]
  total: number
}

export interface CreateCommentRequest {
  text: string
}

export interface AddFavoriteRequest {
  pollId: string
}

export interface UpdateProfileRequest {
  username?: string
  avatar?: string
  hideEmail?: boolean
  gender?: string | null
  birthDate?: string | null
  allowMessages?: boolean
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
  categories?: string[] // для объединённых фильтров (knowledge = didyouknow + riddle)
  status?: 'active' | 'ended'
  sort?: 'new' | 'popular' | 'trending'
  isOfficial?: boolean
  type?: 'poll' | 'quiz'
  communityId?: string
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
  levelName?: string
  levelProgress?: number
  xpToNext?: number
  gender: string | null
  birthDate: string | null
  createdAt: string
  stats: {
    polls: number
    votesGiven: number
    votesReceived: number
    followers: number
    following: number
  }
  isFollowing: boolean
  allowMessages: boolean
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

// DM Chat types
export interface ConversationMessage {
  id: string
  content: string
  createdAt: string
  conversationId: string
  senderId: string
  sender: {
    id: string
    username: string | null
    avatar: string | null
  }
}

export interface ConversationListItem {
  id: string
  updatedAt: string
  otherUser: {
    id: string
    username: string | null
    avatar: string | null
    level: number
  } | null
  lastMessage: ConversationMessage | null
  unreadCount: number
}

export interface ConversationMessagesResponse {
  messages: ConversationMessage[]
  nextCursor: string | null
}

// Communities
export interface Community {
  id: string
  name: string
  slug: string
  description: string | null
  coverUrl: string | null
  icon: string | null
  membersCount: number
  minCorrect: number
  isMember: boolean
  memberInfo: { id: string; score: number; joinedAt: string } | null
  questions?: CommunityQuestion[]
}

export interface CommunityQuestion {
  id: string
  question: string
  options: string[]
}

export interface JoinCommunityResult {
  passed: boolean
  correctCount: number
  totalQuestions: number
  minRequired: number
  xpEarned?: number
  results: {
    questionId: string
    selectedIndex: number
    correctIndex: number
    isCorrect: boolean
  }[]
}
