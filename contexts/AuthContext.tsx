import { api } from '@/lib/api'
import { User } from '@/lib/apiTypes'
import { mixpanel } from '@/lib/mixpanel'
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isNewUser: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  clearNewUser: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isNewUser, setIsNewUser] = useState(false)

  // Check if user is already authenticated on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = await api.getToken()
      if (token) {
        const userData = await api.getMe()
        setUser(userData)
      }
    } catch (error) {
      console.warn('[AuthContext] checkAuth error:', error)
      // Если это не 401 (токен очищается в интерсепторе), возможно это ошибка сети
      // Не удаляем токен безусловно, чтобы при сбое сети сессия не сбрасывалась.
      const token = await api.getToken()
      if (!token) {
        setUser(null)
      }
      // При сетевой ошибке user останется null и приложение может выкинуть на логин,
      // но токен сохранится и при перезапуске (когда сеть появится) вход произойдет автоматически.
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login({ email, password })
      await api.setToken(response.token)
      setUser(response.user)
      mixpanel.identify(response.user.id)
      mixpanel.track('Log In', { method: 'email' })
    } catch (error) {
      throw error
    }
  }

  const register = async (email: string, password: string) => {
    try {
      const response = await api.register({ email, password })
      await api.setToken(response.token)
      setUser(response.user)
      setIsNewUser(true)
      mixpanel.identify(response.user.id)
      mixpanel.track('Sign Up', { method: 'email' })
    } catch (error) {
      throw error
    }
  }

  const logout = async () => {
    try {
      await api.clearToken()
      mixpanel.track('Log Out')
      mixpanel.reset()
      setUser(null)
    } catch (error) {
      console.warn('Logout failed:', error)
    }
  }

  const refreshUser = async () => {
    try {
      const userData = await api.getMe()
      setUser(userData)
    } catch (error) {
      console.error('Refresh user failed:', error)
      throw error
    }
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isNewUser,
    login,
    register,
    logout,
    refreshUser,
    clearNewUser: () => setIsNewUser(false),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

/* ==========================================================================
   LEGACY SMS AUTH METHODS - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

const login = async (phone: string, code: string) => {
  try {
    const response = await api.verifyCode({ phone, code })
    await api.setToken(response.token)
    setUser(response.user)
  } catch (error) {
    console.error('Login failed:', error)
    throw error
  }
}

========================================================================== */
