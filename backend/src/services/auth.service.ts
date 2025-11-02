import { prisma } from '../lib/prisma'
import { signToken } from '../lib/jwt'
import axios from 'axios'

// Temporary storage for SMS codes (in production use Redis with TTL)
const SMS_CODES = new Map<string, string>()

export class AuthService {
  /**
   * Send SMS verification code via SMS.RU
   * @param phone - Phone number in format +79991234567
   */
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

  /**
   * Send verification code to phone
   * @param phone - Phone number in format +79991234567
   */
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
        createdAt: user.createdAt
      }
    }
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
