import { Router } from 'express';
import { body } from 'express-validator';
import { wishlistController } from '../controllers/wishlist.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

router.get('/get_wishlist', authenticate, wishlistController.getWishlist.bind(wishlistController));
router.post('/add_to_wishlist', authenticate, validate([
  body('productId').notEmpty().isUUID(),
]), wishlistController.addToWishlist.bind(wishlistController));
router.delete('/remove_from_wishlist/:productId', authenticate, wishlistController.removeFromWishlist.bind(wishlistController));
router.delete('/clear_wishlist', authenticate, wishlistController.clearWishlist.bind(wishlistController));

export default router;
