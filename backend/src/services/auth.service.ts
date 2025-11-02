import { prisma } from '../lib/prisma'
import { signToken } from '../lib/jwt'

// Mock SMS service - replace with real SMS provider (Twilio, etc.)
const SMS_CODES = new Map<string, string>()

export class AuthService {
  // Send verification code to phone
  async sendVerificationCode(phone: string): Promise<void> {
    // Generate 6-digit code (use fixed code in dev mode)
    const code = process.env.NODE_ENV === 'development'
      ? '111111'
      : Math.floor(100000 + Math.random() * 900000).toString()

    // Store code temporarily (in production use Redis with TTL)
    SMS_CODES.set(phone, code)

    // TODO: Send SMS via provider
    console.log(`📱 SMS Code for ${phone}: ${code}`)

    // Auto-expire after 5 minutes
    setTimeout(() => SMS_CODES.delete(phone), 5 * 60 * 1000)
  }

  // Verify code and return JWT token
  async verifyCode(phone: string, code: string): Promise<string> {
    const storedCode = SMS_CODES.get(phone)

    if (!storedCode || storedCode !== code) {
      throw new Error('Invalid or expired verification code')
    }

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

    return token
  }

  // Get user by ID
  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        username: true,
        avatar: true,
        xp: true,
        level: true,
        createdAt: true
      }
    })
  }
}
