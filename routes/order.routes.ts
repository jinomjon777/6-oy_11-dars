import { Router } from 'express';
import { body } from 'express-validator';
import { orderController } from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

const billingValidation = [
  body('billing.firstName').trim().notEmpty(),
  body('billing.lastName').trim().notEmpty(),
  body('billing.streetAddress').trim().notEmpty(),
  body('billing.city').trim().notEmpty(),
  body('billing.phoneNumber').trim().notEmpty(),
  body('billing.email').trim().isEmail(),
  body('paymentMethod').isIn(['cash_on_delivery', 'bank']),
];

router.post('/place_order', authenticate, validate(billingValidation), orderController.placeOrder.bind(orderController));
router.get('/get_my_orders', authenticate, orderController.getMyOrders.bind(orderController));
router.get('/get_my_order/:id', authenticate, orderController.getOne.bind(orderController));
router.patch('/cancel_order/:id', authenticate, orderController.cancel.bind(orderController));
router.get('/get_all_orders', authenticate, authorize('admin'), orderController.getAllOrders.bind(orderController));
router.patch('/update_order_status/:id', authenticate, authorize('admin'), validate([
  body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
]), orderController.updateStatus.bind(orderController));

export default router;
