import { Router } from 'express';
import { body } from 'express-validator';
import { cartController } from '../controllers/cart.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

router.get('/get_cart', authenticate, cartController.getCart.bind(cartController));
router.post('/add_cart_item', authenticate, validate([
  body('productId').notEmpty().isUUID(),
  body('quantity').optional().isInt({ min: 1 }),
]), cartController.addItem.bind(cartController));
router.patch('/update_cart_item/:itemId', authenticate, validate([
  body('quantity').isInt({ min: 1 }),
]), cartController.updateItem.bind(cartController));
router.delete('/delete_cart_item/:itemId', authenticate, cartController.removeItem.bind(cartController));
router.delete('/clear_cart', authenticate, cartController.clearCart.bind(cartController));

export default router;
