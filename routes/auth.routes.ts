import { Router } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ min: 2, max: 100 }),
  body('email').trim().notEmpty().isEmail().normalizeEmail(),
  body('password')
    .notEmpty().isLength({ min: 8 })
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must contain at least one digit.'),
];

const loginValidation = [
  body('email').trim().notEmpty().isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

const verifyLoginOtpValidation = [
  body('email').trim().notEmpty().isEmail().normalizeEmail(),
  body('code').trim().notEmpty().isLength({ min: 6, max: 6 }),
];

const forgotPasswordValidation = [
  body('email').trim().notEmpty().isEmail().normalizeEmail(),
];

const resetPasswordValidation = [
  body('token').notEmpty(),
  body('password').notEmpty().isLength({ min: 8 }).matches(/[A-Z]/).matches(/[0-9]/),
];

const refreshTokenValidation = [body('refreshToken').notEmpty()];
const logoutValidation = [body('refreshToken').notEmpty()];

router.post('/register', validate(registerValidation), authController.register.bind(authController));
router.post('/login', validate(loginValidation), authController.login.bind(authController));
router.post('/login_verify', validate(verifyLoginOtpValidation), authController.verifyLoginOtp.bind(authController));
router.post('/logout', validate(logoutValidation), authController.logout.bind(authController));
router.post('/refresh_token', validate(refreshTokenValidation), authController.refreshToken.bind(authController));
router.post('/forgot_password', validate(forgotPasswordValidation), authController.forgotPassword.bind(authController));
router.post('/reset_password', validate(resetPasswordValidation), authController.resetPassword.bind(authController));
router.get('/get_me', authenticate, authController.getMe.bind(authController));

export default router;
