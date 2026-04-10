import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

export async function sendEmail(options: EmailOptions): Promise<void> {
  await transporter.sendMail({
    from: `"Exclusive" <${env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
  });
}

export function buildVerificationOtpEmail(
  name: string,
  otp: string
): Pick<EmailOptions, 'subject' | 'html'> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #DB4444;">Exclusive — Email Tasdiqlash</h2>
      <p>Salom <strong>${name}</strong>,</p>
      <p>Ro'yxatdan o'tganingiz uchun rahmat! Emailingizni tasdiqlash uchun quyidagi kodni kiriting.</p>
      <p>Kod <strong>10 daqiqa</strong> amal qiladi.</p>
      <div style="text-align:center;margin:24px 0;">
        <span style="display:inline-block;padding:16px 32px;background:#DB4444;color:#fff;
                     font-size:32px;font-weight:bold;letter-spacing:8px;border-radius:8px;">
          ${otp}
        </span>
      </div>
      <hr/>
      <p style="color:#888;font-size:12px;">
        Agar siz ro'yxatdan o'tmagan bo'lsangiz, ushbu xatni e'tiborsiz qoldiring.
      </p>
    </div>
  `;

  return { subject: 'Email tasdiqlash kodi — Exclusive', html };
}

export function buildLoginOtpEmail(
  name: string,
  otp: string
): Pick<EmailOptions, 'subject' | 'html'> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #DB4444;">Exclusive — Kirish Kodi</h2>
      <p>Salom <strong>${name}</strong>,</p>
      <p>Hisobingizga kirishni tasdiqlash uchun quyidagi kodni kiriting.</p>
      <p>Kod <strong>10 daqiqa</strong> amal qiladi.</p>
      <div style="text-align:center;margin:24px 0;">
        <span style="display:inline-block;padding:16px 32px;background:#DB4444;color:#fff;
                     font-size:32px;font-weight:bold;letter-spacing:8px;border-radius:8px;">
          ${otp}
        </span>
      </div>
      <hr/>
      <p style="color:#888;font-size:12px;">
        Agar siz kirmoqchi bo'lmagan bo'lsangiz, parolingizni zudlik bilan o'zgartiring.
      </p>
    </div>
  `;

  return { subject: 'Kirish tasdiqlash kodi — Exclusive', html };
}

export function buildPasswordResetEmail(
  name: string,
  resetToken: string
): Pick<EmailOptions, 'subject' | 'html'> {
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #DB4444;">Exclusive — Password Reset</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>You requested a password reset. Click the button below to set a new password.</p>
      <p>This link expires in <strong>1 hour</strong>.</p>
      <a href="${resetUrl}"
         style="display:inline-block;padding:12px 24px;background:#DB4444;color:#fff;
                text-decoration:none;border-radius:4px;margin:16px 0;">
        Reset Password
      </a>
      <p>Or copy this link into your browser:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <hr/>
      <p style="color:#888;font-size:12px;">
        If you did not request a password reset, please ignore this email.
      </p>
    </div>
  `;

  return { subject: 'Password Reset Request — Exclusive', html };
}
