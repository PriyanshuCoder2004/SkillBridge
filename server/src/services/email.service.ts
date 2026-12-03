import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export class EmailService {
  private static transporter: nodemailer.Transporter | null = null;

  public static isConfigured(): boolean {
    return Boolean(env.SMTP_HOST?.trim() && env.SMTP_USER?.trim() && env.SMTP_PASS?.trim());
  }

  private static getTransporter(): nodemailer.Transporter | null {
    if (this.transporter) return this.transporter;

    const host = env.SMTP_HOST?.trim();
    const user = env.SMTP_USER?.trim();
    const pass = env.SMTP_PASS?.trim();

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user,
          pass,
        },
      });
      return this.transporter;
    }

    return null;
  }

  public static async sendEmail(payload: EmailPayload): Promise<boolean> {
    const transporter = this.getTransporter();

    if (transporter) {
      try {
        const info = await transporter.sendMail({
          from: env.SMTP_FROM.trim(),
          to: payload.to,
          subject: payload.subject,
          text: payload.text,
          html: payload.html,
        });
        console.log(`[EmailService] Dispatched live email via ${env.SMTP_HOST} to ${payload.to} (messageId=${info.messageId})`);
        return true;
      } catch (error) {
        console.error('[EmailService] Failed to dispatch live email via SMTP:', error);
        return false;
      }
    }

    // Fallback: Safe Local Dev Demo Mode
    if (env.NODE_ENV === 'development') {
      console.warn('[EmailService] WARNING: SMTP credentials not configured — falling back to Local Dev Demo Console Mode.');
      console.log('\n================== [LOCAL DEV ONLY - DEMO MODE: EMAIL] ==================');
      console.log(`To: ${payload.to}`);
      console.log(`Subject: ${payload.subject}`);
      console.log(`Body (Text):\n${payload.text}`);
      console.log('=========================================================================\n');
    }

    return true;
  }

  public static async sendVerificationEmail(email: string, code: string): Promise<boolean> {
    const verificationUrl = `${env.APP_FRONTEND_URL}/verify-email?token=${encodeURIComponent(code)}&email=${encodeURIComponent(email)}`;
    return this.sendEmail({
      to: email,
      subject: `SkillBridge Verification Code: ${code}`,
      text: `Welcome to SkillBridge!\n\nYour 6-digit email verification code is: ${code}\n\nEnter this code on the verification page (valid for 24 hours), or click the link below:\n${verificationUrl}\n\nIf you did not register for SkillBridge, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0;">Verify Your SkillBridge Account</h2>
          <p style="color: #334155;">Welcome to the SkillBridge Academia–Industry Collaboration Portal.</p>
          <p style="color: #334155;">Use the 6-digit verification passcode below to activate your account (valid for 24 hours):</p>
          <div style="margin: 22px 0; padding: 16px; background-color: #f1f5f9; border: 1px dashed #94a3b8; border-radius: 8px; text-align: center;">
            <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">${code}</span>
          </div>
          <p style="color: #334155;">Or click the button below to verify automatically:</p>
          <div style="margin: 22px 0;">
            <a href="${verificationUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Verify Email Address</a>
          </div>
          <p style="color: #64748b; font-size: 12px; word-break: break-all;">Direct link: ${verificationUrl}</p>
        </div>
      `,
    });
  }

  public static async sendPasswordResetEmail(email: string, code: string): Promise<boolean> {
    const resetUrl = `${env.APP_FRONTEND_URL}/reset-password?token=${encodeURIComponent(code)}&email=${encodeURIComponent(email)}`;
    return this.sendEmail({
      to: email,
      subject: `SkillBridge Password Reset Code: ${code}`,
      text: `You requested a password reset for your SkillBridge account.\n\nYour 6-digit password reset code is: ${code}\n\nEnter this code on the Set New Password page (valid for 15 minutes), or click the link below:\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0;">Password Recovery Request</h2>
          <p style="color: #334155;">We received a request to reset your SkillBridge account password.</p>
          <p style="color: #334155;">Enter the 6-digit recovery passcode below on the Reset Password page (single-use, expires in 15 minutes):</p>
          <div style="margin: 22px 0; padding: 16px; background-color: #f1f5f9; border: 1px dashed #94a3b8; border-radius: 8px; text-align: center;">
            <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">${code}</span>
          </div>
          <div style="margin: 22px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
          </div>
          <p style="color: #64748b; font-size: 12px; word-break: break-all;">Direct link: ${resetUrl}</p>
        </div>
      `,
    });
  }
}
