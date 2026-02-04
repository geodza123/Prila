/**
 * Email Service
 * Handles sending emails for password reset and other notifications
 */

export class EmailService {
    /**
     * Send password reset email with token
     * @param email - User's email address
     * @param token - Password reset token
     */
    async sendPasswordResetEmail(email: string, token: string): Promise<void> {
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8081'
        const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`

        // TODO: Replace with actual email service (SendGrid, AWS SES, Nodemailer, etc.)
        // For now, log to console for development
        console.log('\n========== PASSWORD RESET EMAIL ==========')
        console.log(`To: ${email}`)
        console.log(`Subject: Password Reset Request - PhotoVote`)
        console.log(`\nReset URL: ${resetUrl}`)
        console.log(`Token: ${token}`)
        console.log('==========================================\n')

        /*
        // Example implementation with Nodemailer:
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        })
    
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || 'noreply@photovote.app',
          to: email,
          subject: 'Password Reset Request - PhotoVote',
          html: `
            <h2>Password Reset Request</h2>
            <p>You requested to reset your password. Click the link below to proceed:</p>
            <p><a href="${resetUrl}">Reset Password</a></p>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
          `,
        })
        */

        // Simulate email sending delay
        await new Promise((resolve) => setTimeout(resolve, 100))
    }
}

export const emailService = new EmailService()
