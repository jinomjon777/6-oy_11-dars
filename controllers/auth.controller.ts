import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';

function sanitizeUser(user: { id: string; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body as {
        name: string;
        email: string;
        password: string;
      };
      await authService.register({ name, email, password });

      res.status(201).json({
        status: 'success',
        message: 'Ro\'yxatdan muvaffaqiyatli o\'tdingiz.',
      });
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      await authService.login({ email, password });

      res.status(200).json({
        status: 'success',
        message: 'Emailingizga kirish kodi yuborildi. Kodni kiriting.',
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyLoginOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, code } = req.body as { email: string; code: string };
      const { user, tokens } = await authService.verifyLoginOtp(email, code);

      res.status(200).json({
        status: 'success',
        data: {
          user: sanitizeUser(user),
          ...tokens,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      await authService.logout(refreshToken);

      res.status(200).json({ status: 'success', message: 'Logged out successfully.' });
    } catch (err) {
      next(err);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      const tokens = await authService.refreshTokens(refreshToken);

      res.status(200).json({ status: 'success', data: tokens });
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body as { email: string };
      await authService.forgotPassword(email);

      res.status(200).json({
        status: 'success',
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    } catch (err) {
      next(err);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body as { token: string; password: string };
      await authService.resetPassword(token, password);

      res.status(200).json({
        status: 'success',
        message: 'Password reset successfully. Please log in.',
      });
    } catch (err) {
      next(err);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(200).json({ status: 'success', data: { user: req.user } });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
