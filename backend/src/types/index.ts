import { FastifyRequest } from 'fastify'

// Extend FastifyRequest to include user info
export interface AuthRequest extends FastifyRequest {
  userId: string
  phone: string
}

// API Request/Response types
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

export interface AuthPhoneRequest {
  phone: string
}

export interface AuthVerifyRequest {
  phone: string
  code: string
}

export interface UpdateProfileRequest {
  username?: string
  avatar?: string
}
