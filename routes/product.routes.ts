import { Router } from 'express';
import { body } from 'express-validator';
import { productController } from '../controllers/product.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

const createValidation = [
  body('name').trim().notEmpty().withMessage('Mahsulot nomi kiritilishi shart.'),
  body('price').isFloat({ min: 0 }).withMessage('Narx musbat son bo\'lishi kerak.'),
  body('category').trim().notEmpty().withMessage('Kategoriya kiritilishi shart.'),
  body('stock').optional().isInt({ min: 0 }),
];

router.get('/get_all_products', productController.getAll.bind(productController));
router.get('/get_discounted_products', productController.getDiscounted.bind(productController));
router.get('/get_one_product/:id', productController.getOne.bind(productController));
router.post('/create_product', authenticate, authorize('admin'), validate(createValidation), productController.create.bind(productController));
router.put('/update_product/:id', authenticate, authorize('admin'), productController.update.bind(productController));
router.delete('/delete_product/:id', authenticate, authorize('admin'), productController.remove.bind(productController));

export default router;
