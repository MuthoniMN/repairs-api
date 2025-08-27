import * as nodemailer from 'nodemailer';

class MailerService {
    private transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendInvitation(email: string, token: string): Promise<boolean> {
        try {
            const invitationLink = `${process.env.FRONTEND_URL}/invitation?token=${token}`;

            const mailOptions = {
                from: process.env.SMTP_FROM || 'noreply@repairs-api.com',
                to: email,
                subject: 'Invitation to Join Repairs System',
                html: `
                    <h2>You've been invited to join the Repairs System</h2>
                    <p>Click the link below to create your account:</p>
                    <a href="${invitationLink}" style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px;">
                        Accept Invitation
                    </a>
                    <p>This invitation link will expire in 24 hours.</p>
                    <p>If you didn't request this invitation, please ignore this email.</p>
                `,
            };

            await this.transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Failed to send invitation email:', error);
            return false;
        }
    }

    async sendOtp(email: string, code: string): Promise<boolean> {
        try {
            const mailOptions = {
                from: process.env.SMTP_FROM || 'noreply@repairs-api.com',
                to: email,
                subject: 'Your OTP Code for Repairs System',
                html: `
                    <h2>Your One-Time Password</h2>
                    <p>Your OTP code is: <strong>${code}</strong></p>
                    <p>This code will expire in 10 minutes.</p>
                    <p>If you didn't request this OTP, please ignore this email.</p>
                `,
            };

            await this.transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Failed to send OTP email:', error);
            return false;
        }
    }

    async sendPasswordReset(email: string, resetToken: string): Promise<boolean> {
        try {
            const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

            const mailOptions = {
                from: process.env.SMTP_FROM || 'noreply@repairs-api.com',
                to: email,
                subject: 'Password Reset Request',
                html: `
                    <h2>Password Reset Request</h2>
                    <p>Click the link below to reset your password:</p>
                    <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px;">
                        Reset Password
                    </a>
                    <p>This link will expire in 1 hour.</p>
                    <p>If you didn't request a password reset, please ignore this email.</p>
                `,
            };

            await this.transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Failed to send password reset email:', error);
            return false;
        }
    }
}

export default MailerService;
