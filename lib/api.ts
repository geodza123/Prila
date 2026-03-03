import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system/legacy'
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import {
  ApiError,
  Comment,
  CommentsResponse,
  Community,
  ConversationListItem,
  ConversationMessage,
  ConversationMessagesResponse,
  CreatePollRequest,
  FollowersResponse,
  FollowingResponse,
  JoinCommunityResult,
  LeaderboardEntry,
  LoginRequest,
  LoginResponse,
  Poll,
  PollFilters,
  PresignedUrlRequest,
  PresignedUrlResponse,
  Profile,
  RegisterRequest,
  RegisterResponse,
  UpdateProfileRequest,
  User,
  UserProfile,
  Vote,
  VoteRequest,
  VoteResponse
} from './apiTypes'

// Get API URL from environment
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api'

const TOKEN_KEY = '@photowite_token'

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await this.getToken()
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiError>) => {
        // Ожидаемые ошибки — warn вместо error чтобы НЕ создавать красные оверлеи в Expo Dev
        console.warn('[API] Error:', error.config?.url, error.response?.status ?? error.code)

        // If 401, clear token and redirect to auth
        if (error.response?.status === 401) {
          await this.clearToken()
        }

        // Backend возвращает { error: "Bad Request", message: "описание" }
        // Приоритет: message (описание) > error (тип) > fallback
        const message = error.response?.data?.message || error.response?.data?.error || error.message || 'An error occurred'
        throw new Error(message)
      }
    )
  }

  // Token management
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY)
    } catch (error) {
      console.error('Error getting token:', error)
      return null
    }
  }

  async setToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token)
    } catch (error) {
      console.error('Error setting token:', error)
    }
  }

  async clearToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY)
    } catch (error) {
      console.warn('Error clearing token:', error)
    }
  }

  // Auth endpoints - Email + Password
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    const response = await this.client.post<RegisterResponse>('/auth/register', data)
    return response.data
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/login', data)
    return response.data
  }

  async getMe(): Promise<User> {
    const response = await this.client.get<User>('/auth/me')
    return response.data
  }

  /* ==========================================================================
     LEGACY SMS AUTH METHODS - COMMENTED OUT FOR FUTURE USE
     ==========================================================================

  async sendCode(data: SendCodeRequest): Promise<SendCodeResponse> {
    const response = await this.client.post<SendCodeResponse>('/auth/send-code', data)
    return response.data
  }

  async verifyCode(data: VerifyCodeRequest): Promise<VerifyCodeResponse> {
    const response = await this.client.post<VerifyCodeResponse>('/auth/verify', data)
    return response.data
  }

  ========================================================================== */

  // Poll endpoints
  async getPolls(filters?: PollFilters): Promise<Poll[]> {
    // Конвертируем categories[] в comma-separated string для query
    const params: Record<string, any> = { ...filters }
    if (params.categories && Array.isArray(params.categories)) {
      params.categories = params.categories.join(',')
    }
    const response = await this.client.get<Poll[]>('/polls', { params })
    return response.data
  }

  async getDidYouKnowFacts(): Promise<Poll[]> {
    return this.getPolls({ category: 'didyouknow', isOfficial: true, type: 'quiz', limit: 10 })
  }

  // Predictions (Пари) endpoints
  async getPredictions(status?: string): Promise<any[]> {
    const response = await this.client.get('/predictions', { params: { status } })
    return response.data
  }

  async getPrediction(id: string): Promise<any> {
    const response = await this.client.get(`/predictions/${id}`)
    return response.data
  }

  async createPrediction(data: { title: string; options: string[]; deadline: string; imageUrl?: string }): Promise<any> {
    const response = await this.client.post('/predictions', data)
    return response.data
  }

  async placeBet(predictionId: string, optionId: string, amount: number): Promise<any> {
    const response = await this.client.post(`/predictions/${predictionId}/bet`, { optionId, amount })
    return response.data
  }

  async resolvePrediction(predictionId: string, winnerOptionId: string): Promise<any> {
    const response = await this.client.post(`/predictions/${predictionId}/resolve`, { winnerOptionId })
    return response.data
  }

  async getPoll(id: string): Promise<Poll> {
    const response = await this.client.get<Poll>(`/polls/${id}`)
    return response.data
  }

  async createPoll(data: CreatePollRequest): Promise<Poll> {
    const response = await this.client.post<Poll>('/polls', data)
    return response.data
  }

  async getMyPolls(): Promise<Poll[]> {
    const response = await this.client.get<Poll[]>('/polls/my')
    return response.data
  }

  async deletePoll(id: string): Promise<void> {
    await this.client.delete(`/polls/${id}`)
  }

  async hidePoll(id: string): Promise<void> {
    await this.client.post(`/polls/${id}/hide`)
  }

  async reportPoll(id: string, reason: string): Promise<void> {
    await this.client.post(`/polls/${id}/report`, { reason })
  }

  // Comments endpoints
  async getComments(pollId: string, limit = 50, offset = 0): Promise<CommentsResponse> {
    const response = await this.client.get<CommentsResponse>(`/comments/poll/${pollId}`, {
      params: { limit, offset }
    })
    return response.data
  }

  async createComment(pollId: string, text: string): Promise<Comment> {
    const response = await this.client.post<Comment>(`/comments/poll/${pollId}`, { text })
    return response.data
  }

  async deleteComment(commentId: string): Promise<void> {
    await this.client.delete(`/comments/${commentId}`)
  }

  // Vote endpoints
  async vote(data: VoteRequest): Promise<VoteResponse> {
    const response = await this.client.post<VoteResponse>('/votes', data)
    return response.data
  }

  async getVotingHistory(): Promise<Vote[]> {
    const response = await this.client.get<Vote[]>('/votes/history')
    return response.data
  }

  async changeVote(pollId: string, optionId: string): Promise<VoteResponse> {
    const response = await this.client.put<VoteResponse>(`/votes/${pollId}`, { optionId })
    return response.data
  }

  // Favorites endpoints
  async addFavorite(pollId: string): Promise<void> {
    await this.client.post('/favorites', { pollId })
  }

  async removeFavorite(pollId: string): Promise<void> {
    await this.client.delete(`/favorites/${pollId}`)
  }

  async getFavorites(): Promise<Poll[]> {
    const response = await this.client.get<Poll[]>('/favorites')
    return response.data
  }

  async checkFavorite(pollId: string): Promise<{ isFavorited: boolean }> {
    const response = await this.client.get<{ isFavorited: boolean }>(`/favorites/${pollId}/check`)
    return response.data
  }

  // Profile endpoints
  async getProfile(): Promise<Profile> {
    const response = await this.client.get<Profile>('/profile')
    return response.data
  }

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await this.client.patch<User>('/profile', data)
    return response.data
  }

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const response = await this.client.get<LeaderboardEntry[]>('/profile/leaderboard')
    return response.data
  }

  async getRank(): Promise<{ rank: number }> {
    const response = await this.client.get<{ rank: number }>('/profile/rank')
    return response.data
  }

  async deleteAccount(): Promise<void> {
    await this.client.delete('/profile')
  }

  // Upload endpoints
  async getPresignedUrl(data: PresignedUrlRequest): Promise<PresignedUrlResponse> {
    const response = await this.client.post<PresignedUrlResponse>('/upload/presigned-url', data)
    return response.data
  }

  async deleteFile(key: string): Promise<void> {
    await this.client.delete(`/upload/${encodeURIComponent(key)}`)
  }

  // Upload image to presigned URL (direct to S3/MinIO)
  async uploadImage(presignedUrl: string, file: Blob | File, contentType: string): Promise<void> {
    await axios.put(presignedUrl, file, {
      headers: {
        'Content-Type': contentType,
      },
    })
  }

  // Upload image via backend proxy (multipart)
  // Using FileSystem.uploadAsync instead of fetch/FormData due to React Native boundary issues
  async uploadImageViaProxy(uri: string, filename: string): Promise<{ publicUrl: string; key: string }> {
    console.log('[API] uploadImageViaProxy called, uri:', uri, 'filename:', filename)
    const token = await this.getToken()

    try {
      const response = await FileSystem.uploadAsync(`${API_URL}/upload`, uri, {
        fieldName: 'file',
        httpMethod: 'POST',
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        mimeType: 'image/jpeg',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
      });

      if (response.status !== 200) {
        let errorData = { message: '' };
        try {
          errorData = JSON.parse(response.body);
        } catch (e) { }
        console.error('[API] Upload failed:', response.status, errorData);
        throw new Error(errorData.message || `Upload failed: ${response.status}`);
      }

      const data = JSON.parse(response.body);
      console.log('[API] Upload response:', data);
      return data;
    } catch (error: any) {
      console.error('[API] FileSystem.uploadAsync error:', error);
      throw error;
    }
  }

  // User profile endpoints
  async getUserProfile(userId: string): Promise<UserProfile> {
    const response = await this.client.get<UserProfile>(`/users/${userId}`)
    return response.data
  }

  async getUserPolls(userId: string): Promise<Poll[]> {
    const response = await this.client.get<{ polls: Poll[]; total: number }>(`/users/${userId}/polls`)
    return response.data.polls
  }

  // Follow endpoints
  async followUser(userId: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post<{ success: boolean; message: string }>(`/follows/${userId}`)
    return response.data
  }

  async unfollowUser(userId: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.delete<{ success: boolean; message: string }>(`/follows/${userId}`)
    return response.data
  }

  async checkFollowing(userId: string): Promise<{ isFollowing: boolean }> {
    const response = await this.client.get<{ isFollowing: boolean }>(`/follows/${userId}/check`)
    return response.data
  }

  async getMyFollowers(): Promise<FollowersResponse> {
    const response = await this.client.get<FollowersResponse>('/follows/me/followers')
    return response.data
  }

  async getMyFollowing(): Promise<FollowingResponse> {
    const response = await this.client.get<FollowingResponse>('/follows/me/following')
    return response.data
  }

  async getUserFollowers(userId: string): Promise<FollowersResponse> {
    const response = await this.client.get<FollowersResponse>(`/follows/${userId}/followers`)
    return response.data
  }

  async getUserFollowing(userId: string): Promise<FollowingResponse> {
    const response = await this.client.get<FollowingResponse>(`/follows/${userId}/following`)
    return response.data
  }

  // ====== DM Messages ======

  async getConversations(): Promise<ConversationListItem[]> {
    const response = await this.client.get<ConversationListItem[]>('/messages/conversations')
    return response.data
  }

  async createConversation(userId: string) {
    const response = await this.client.post('/messages/conversations', { userId })
    return response.data
  }

  async getMessages(conversationId: string, cursor?: string): Promise<ConversationMessagesResponse> {
    const params = cursor ? `?cursor=${cursor}` : ''
    const response = await this.client.get<ConversationMessagesResponse>(`/messages/conversations/${conversationId}${params}`)
    return response.data
  }

  async sendMessageRest(conversationId: string, content: string): Promise<ConversationMessage> {
    const response = await this.client.post<ConversationMessage>(`/messages/conversations/${conversationId}/send`, { content })
    return response.data
  }

  async markConversationAsRead(conversationId: string) {
    const response = await this.client.post(`/messages/conversations/${conversationId}/read`)
    return response.data
  }

  async getUnreadCount(): Promise<{ count: number }> {
    const response = await this.client.get<{ count: number }>('/messages/unread-count')
    return response.data
  }

  async canMessageUser(userId: string): Promise<{ canMessage: boolean }> {
    const response = await this.client.get<{ canMessage: boolean }>(`/messages/can-message/${userId}`)
    return response.data
  }

  // Push notifications
  async savePushToken(pushToken: string): Promise<void> {
    await this.client.post('/auth/push-token', { pushToken })
  }

  async removePushToken(): Promise<void> {
    await this.client.delete('/auth/push-token')
  }

  // Communities
  async getCommunities(): Promise<Community[]> {
    const response = await this.client.get<Community[]>('/communities')
    return response.data
  }

  async getCommunity(id: string): Promise<Community> {
    const response = await this.client.get<Community>(`/communities/${id}`)
    return response.data
  }

  async joinCommunity(id: string, answers: number[]): Promise<JoinCommunityResult> {
    const response = await this.client.post<JoinCommunityResult>(`/communities/${id}/join`, { answers })
    return response.data
  }
}

export const api = new ApiClient()
