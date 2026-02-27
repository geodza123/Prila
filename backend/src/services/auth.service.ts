import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { signToken } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import { emailService } from './email.service'

const SALT_ROUNDS = 10
const RESET_TOKEN_EXPIRY_HOURS = 1

export class AuthService {
  /**
   * Register new user with email and password
   */
  async register(email: string, password: string): Promise<{ token: string; user: any }> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      throw new Error('User with this email already exists')
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

    // Create user with auto-generated username from email prefix
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        username: email.split('@')[0]
      }
    })

    // Generate JWT token
    const token = signToken({
      userId: user.id,
      email: user.email
    })

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        username: user.username,
        avatar: user.avatar,
        hideEmail: user.hideEmail,
        xp: user.xp,
        level: user.level,
        gender: user.gender,
        birthDate: user.birthDate,
        allowMessages: user.allowMessages,
        createdAt: user.createdAt
      }
    }
  }

  /**
   * Login user with email and password
   */
  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    // Find user
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      throw new Error('Invalid email or password')
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      throw new Error('Invalid email or password')
    }

    // Generate JWT token
    const token = signToken({
      userId: user.id,
      email: user.email
    })

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        username: user.username,
        avatar: user.avatar,
        hideEmail: user.hideEmail,
        xp: user.xp,
        level: user.level,
        gender: user.gender,
        birthDate: user.birthDate,
        allowMessages: user.allowMessages,
        createdAt: user.createdAt
      }
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        username: true,
        avatar: true,
        hideEmail: true,
        xp: true,
        level: true,
        gender: true,
        birthDate: true,
        allowMessages: true,
        createdAt: true
      }
    })
  }

  /**
   * Request password reset - Generate token and send email
   */
  async requestPasswordReset(email: string): Promise<void> {
    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } })

    // Always return success even if user doesn't exist (security: don't leak user existence)
    if (!user) {
      console.log(`Password reset requested for non-existent email: ${email}`)
      return
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex')

    // Calculate expiry time (1 hour from now)
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + RESET_TOKEN_EXPIRY_HOURS)

    // Delete any existing reset tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id }
    })

    // Create new reset token
    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt
      }
    })

    // Send email with reset link
    await emailService.sendPasswordResetEmail(email, token)

    console.log(`Password reset token created for user ${user.id}`)
  }

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Find valid reset token
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true }
    })

    if (!resetToken) {
      throw new Error('Invalid or expired reset token')
    }

    // Check if token has expired
    if (new Date() > resetToken.expiresAt) {
      // Delete expired token
      await prisma.passwordResetToken.delete({ where: { id: resetToken.id } })
      throw new Error('Reset token has expired')
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS)

    // Update user password
    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashedPassword }
    })

    // Delete used reset token
    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } })

    console.log(`Password reset successful for user ${resetToken.userId}`)
  }

  /**
   * Delete user account and all related data
   */
  async deleteAccount(userId: string): Promise<void> {
    // Verify user exists
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      throw new Error('User not found')
    }

    // Delete user (cascade will handle related data)
    // Thanks to onDelete: Cascade in schema, this will automatically delete:
    // - Polls, Votes, Favorites, Follows, PasswordResetTokens
    await prisma.user.delete({ where: { id: userId } })

    console.log(`User account deleted: ${userId}`)
  }
}

/* ==========================================================================
   LEGACY SMS VERIFICATION CODE - COMMENTED OUT FOR FUTURE USE
   ==========================================================================

import axios from 'axios'

// Temporary storage for SMS codes (in production use Redis with TTL)
const SMS_CODES = new Map<string, string>()

// Send SMS verification code via SMS.RU
private async sendSMS(phone: string, code: string): Promise<void> {
  const apiId = process.env.SMS_RU_API_ID
  const testMode = process.env.SMS_RU_TEST_MODE === 'true'

  // If no API ID configured, only log to console (dev fallback)
  if (!apiId) {
    console.log(`📱 SMS Code for ${phone}: ${code} (SMS.RU not configured)`)
    return
  }

  try {
    const message = `Ваш код подтверждения PhotoWite: ${code}`

    // SMS.RU API endpoint
    const url = 'https://sms.ru/sms/send'

    const params = {
      api_id: apiId,
      to: phone.replace('+', ''), // Remove + from phone number
      msg: message,
      json: 1, // Return JSON response
      ...(testMode && { test: 1 }) // Test mode - no balance consumption
    }

    const response = await axios.get(url, { params })

    // Check response status
    if (response.data.status === 'OK') {
      console.log(`✅ SMS sent to ${phone} via SMS.RU (test: ${testMode})`)
    } else {
      console.error(`❌ SMS.RU error:`, response.data)
      // Fallback to console log if SMS failed
      console.log(`📱 SMS Code for ${phone}: ${code} (SMS.RU failed)`)
    }
  } catch (error) {
    console.error('❌ Failed to send SMS via SMS.RU:', error)
    // Fallback to console log on error
    console.log(`📱 SMS Code for ${phone}: ${code} (SMS.RU error)`)
  }
}

// Send verification code to phone
async sendVerificationCode(phone: string): Promise<void> {
  // Generate 6-digit code (use fixed code in dev mode)
  const code = process.env.NODE_ENV === 'development'
    ? '111111'
    : Math.floor(100000 + Math.random() * 900000).toString()

  // Store code temporarily (in production use Redis with TTL)
  SMS_CODES.set(phone, code)
  console.log(`🔑 Stored code for phone "${phone}": ${code}`)
  console.log(`📋 Current SMS_CODES map:`, Array.from(SMS_CODES.entries()))

  // Send SMS via SMS.RU (or fallback to console)
  await this.sendSMS(phone, code)

  // Auto-expire after 5 minutes
  setTimeout(() => SMS_CODES.delete(phone), 5 * 60 * 1000)
}

// Verify code and return JWT token + user data
async verifyCode(phone: string, code: string): Promise<{ token: string; user: any }> {
  console.log(`🔍 Verifying code for phone "${phone}": ${code}`)
  console.log(`📋 Current SMS_CODES map:`, Array.from(SMS_CODES.entries()))

  const storedCode = SMS_CODES.get(phone)
  console.log(`💾 Stored code for this phone: ${storedCode}`)

  if (!storedCode || storedCode !== code) {
    console.log(`❌ Code mismatch! Stored: "${storedCode}", Received: "${code}"`)
    throw new Error('Invalid or expired verification code')
  }

  console.log(`✅ Code verified successfully for ${phone}`)

  // Remove used code
  SMS_CODES.delete(phone)

  // Find or create user
  let user = await prisma.user.findUnique({ where: { phone } })

  if (!user) {
    user = await prisma.user.create({
      data: { phone }
    })
  }

  // Generate JWT token
  const token = signToken({
    userId: user.id,
    phone: user.phone
  })

  // Return both token and user data
  return {
    token,
    user: {
      id: user.id,
      phone: user.phone,
      username: user.username,
      avatar: user.avatar,
      xp: user.xp,
      level: user.level,
      gender: user.gender,
      birthDate: user.birthDate,
      createdAt: user.createdAt
    }
  }
}

========================================================================== */
