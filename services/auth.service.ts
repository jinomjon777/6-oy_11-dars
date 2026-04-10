import crypto from 'crypto';
import { Op } from 'sequelize';
import { User } from '../models/user.model';
import { RefreshToken } from '../models/refreshToken.model';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  decodeRefreshTokenExpiry,
} from '../utils/jwt';
import {
  sendEmail,
  buildPasswordResetEmail,
  buildLoginOtpEmail,
} from '../utils/email';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

// OTP amal qilish muddati (ms): 10 daqiqa
const OTP_EXPIRES_MS = 10 * 60 * 1000; // 600000ms

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

export class AuthService {
  async register(dto: RegisterDto): Promise<void> {
    const existing = await User.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new AppError('Bu email allaqachon ro\'yxatdan o\'tgan.', 409);
    }

    const hashedPassword = await hashPassword(dto.password);

    await User.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: 'user',
      isEmailVerified: true,
    });
  }

  async login(dto: LoginDto): Promise<void> {
    const user = await User.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new AppError('Email yoki parol noto\'g\'ri.', 401);
    }

    const isMatch = await comparePassword(dto.password, user.password);
    if (!isMatch) {
      throw new AppError('Email yoki parol noto\'g\'ri.', 401);
    }

    // Login OTP yuborish
    const otp = generateOtp();
    user.loginOtp = hashOtp(otp);
    user.loginOtpExpires = new Date(Date.now() + OTP_EXPIRES_MS);
    await user.save();

    const { subject, html } = buildLoginOtpEmail(user.name, otp);
    await sendEmail({ to: user.email, subject, html });
  }

  async verifyLoginOtp(email: string, otp: string): Promise<{ user: User; tokens: AuthTokens }> {
    const hashedOtp = hashOtp(otp);

    const user = await User.findOne({
      where: {
        email,
        loginOtp: hashedOtp,
        loginOtpExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      throw new AppError('Kod noto\'g\'ri yoki muddati o\'tgan.', 400);
    }

    user.loginOtp = null;
    user.loginOtpExpires = null;
    await user.save();

    const tokens = await this.generateAndStoreTokens(user);
    return { user, tokens };
  }

  async logout(refreshToken: string): Promise<void> {
    const record = await RefreshToken.findOne({ where: { token: refreshToken } });
    if (!record) {
      throw new AppError('Refresh token not found.', 404);
    }
    await record.destroy();
  }

  async refreshTokens(oldRefreshToken: string): Promise<AuthTokens> {
    let payload;
    try {
      payload = verifyRefreshToken(oldRefreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token.', 401);
    }

    const record = await RefreshToken.findOne({
      where: { token: oldRefreshToken, userId: payload.id },
    });
    if (!record) {
      throw new AppError('Refresh token revoked or not found.', 401);
    }

    if (record.expiresAt < new Date()) {
      await record.destroy();
      throw new AppError('Refresh token expired. Please log in again.', 401);
    }

    const user = await User.findByPk(payload.id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    await record.destroy();
    return this.generateAndStoreTokens(user);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ where: { email } });
    if (!user) return;

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + env.RESET_TOKEN_EXPIRES_IN);
    await user.save();

    const { subject, html } = buildPasswordResetEmail(user.name, resetToken);
    await sendEmail({ to: user.email, subject, html });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      throw new AppError('Reset token is invalid or has expired.', 400);
    }

    user.password = await hashPassword(newPassword);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    await RefreshToken.destroy({ where: { userId: user.id } });
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private async generateAndStoreTokens(user: User): Promise<AuthTokens> {
    const payload = { id: user.id, email: user.email, role: user.role };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = decodeRefreshTokenExpiry(refreshToken);

    await RefreshToken.create({ token: refreshToken, userId: user.id, expiresAt });

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
