import { Router } from 'express';
import { body } from 'express-validator';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

router.get('/get_profile', authenticate, userController.getProfile.bind(userController));
router.patch('/update_profile', authenticate, validate([
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
]), userController.updateProfile.bind(userController));
router.patch('/change_password', authenticate, validate([
  body('currentPassword').notEmpty(),
  body('newPassword').notEmpty().isLength({ min: 8 }).matches(/[A-Z]/).matches(/[0-9]/),
  body('confirmPassword').notEmpty(),
]), userController.changePassword.bind(userController));
router.delete('/delete_account', authenticate, validate([
  body('password').notEmpty(),
]), userController.deleteAccount.bind(userController));

router.get('/get_all_users', authenticate, authorize('admin'), userController.getAllUsers.bind(userController));
router.get('/get_user/:id', authenticate, authorize('admin'), userController.getUserById.bind(userController));
router.patch('/update_user_role/:id', authenticate, authorize('admin'), validate([
  body('role').isIn(['user', 'admin']),
]), userController.changeUserRole.bind(userController));
router.delete('/delete_user/:id', authenticate, authorize('admin'), userController.adminDeleteUser.bind(userController));

export default router;
