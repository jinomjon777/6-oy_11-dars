import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';

export class UserController {
  // ─── User o'zi uchun ─────────────────────────────────────────────────────

  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getProfile(req.user!.id);
      res.json({ status: 'success', data: user });
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email } = req.body as { name?: string; email?: string };
      const user = await userService.updateProfile(req.user!.id, { name, email });
      res.json({ status: 'success', message: 'Profil yangilandi.', data: user });
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body as {
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
      };
      await userService.changePassword(req.user!.id, { currentPassword, newPassword, confirmPassword });
      res.json({ status: 'success', message: 'Parol muvaffaqiyatli o\'zgartirildi.' });
    } catch (err) {
      next(err);
    }
  }

  async deleteAccount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { password } = req.body as { password: string };
      await userService.deleteAccount(req.user!.id, password);
      res.json({ status: 'success', message: 'Hisob o\'chirildi.' });
    } catch (err) {
      next(err);
    }
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  async getAllUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await userService.getAllUsers();
      res.json({ status: 'success', total: users.length, data: users });
    } catch (err) {
      next(err);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getUserById(req.params.id);
      res.json({ status: 'success', data: user });
    } catch (err) {
      next(err);
    }
  }

  async changeUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = req.body as { role: 'user' | 'admin' };
      const user = await userService.changeUserRole(req.params.id, role);
      res.json({ status: 'success', message: 'Role o\'zgartirildi.', data: user });
    } catch (err) {
      next(err);
    }
  }

  async adminDeleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await userService.adminDeleteUser(req.params.id);
      res.json({ status: 'success', message: 'Foydalanuvchi o\'chirildi.' });
    } catch (err) {
      next(err);
    }
  }
}

export const userController = new UserController();
