import { FastifyRequest } from 'fastify'

// Extend FastifyRequest to include user info
export interface AuthRequest extends FastifyRequest {
  userId: string
  email: string
}

// API Request/Response types - Email + Password Auth
export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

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

export interface UpdateProfileRequest {
  username?: string
  avatar?: string
  hideEmail?: boolean
  gender?: string
  birthDate?: string
  allowMessages?: boolean
}

/* ==========================================================================
   LEGACY SMS AUTH TYPES - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

export interface AuthPhoneRequest {
  phone: string
}

export interface AuthVerifyRequest {
  phone: string
  code: string
}

========================================================================== */
