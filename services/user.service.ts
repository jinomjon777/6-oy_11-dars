import { User } from '../models/user.model';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { AppError } from '../utils/AppError';

export interface UpdateProfileDto {
  name?: string;
  email?: string;
  address?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export class UserService {
  async getProfile(userId: string): Promise<User> {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires', 'emailVerificationToken'] },
    });
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<User> {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);

    // Email o'zgartirilsa boshqa foydalanuvchida borligini tekshirish
    if (dto.email && dto.email !== user.email) {
      const existing = await User.findOne({ where: { email: dto.email } });
      if (existing) throw new AppError('Bu email allaqachon ishlatilmoqda.', 409);
    }

    await user.update({
      ...(dto.name  ? { name: dto.name }   : {}),
      ...(dto.email ? { email: dto.email } : {}),
    });

    return user.reload({
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires', 'emailVerificationToken'] },
    });
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new AppError('Yangi parollar bir-biriga mos kelmadi.', 400);
    }

    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);

    const isMatch = await comparePassword(dto.currentPassword, user.password);
    if (!isMatch) throw new AppError('Joriy parol noto\'g\'ri.', 401);

    user.password = await hashPassword(dto.newPassword);
    await user.save();
  }

  async deleteAccount(userId: string, password: string): Promise<void> {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) throw new AppError('Parol noto\'g\'ri.', 401);

    await user.destroy();
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  async getAllUsers(): Promise<User[]> {
    return User.findAll({
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires', 'emailVerificationToken'] },
      order: [['createdAt', 'DESC']],
    });
  }

  async getUserById(userId: string): Promise<User> {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires', 'emailVerificationToken'] },
    });
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);
    return user;
  }

  async changeUserRole(userId: string, role: 'user' | 'admin'): Promise<User> {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);
    await user.update({ role });
    return user.reload({
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires', 'emailVerificationToken'] },
    });
  }

  async adminDeleteUser(userId: string): Promise<void> {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi.', 404);
    await user.destroy();
  }
}

export const userService = new UserService();
