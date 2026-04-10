import { sequelize } from '../config/database';
import { Order, OrderStatus, PaymentMethod } from '../models/order.model';
import { OrderItem } from '../models/orderItem.model';
import { Cart } from '../models/cart.model';
import { CartItem } from '../models/cartItem.model';
import { Product } from '../models/product.model';
import { AppError } from '../utils/AppError';

export interface BillingDetails {
  firstName: string;
  lastName: string;
  companyName?: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  phoneNumber: string;
  email: string;
}

export interface PlaceOrderDto {
  billing: BillingDetails;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}

export class OrderService {
  /** Savatdagi mahsulotlardan buyurtma yaratadi */
  async placeOrder(userId: string, dto: PlaceOrderDto): Promise<Order> {
    // 1. Savatni olish
    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) throw new AppError('Savat bo\'sh.', 400);

    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [{ model: Product, as: 'product' }],
    });

    if (cartItems.length === 0) throw new AppError('Savat bo\'sh.', 400);

    // 2. Narxlarni hisoblash va stokni tekshirish
    let subtotal = 0;
    const itemSnapshots = cartItems.map((ci) => {
      const product = (ci as CartItem & { product: Product }).product;

      if (product.stock < ci.quantity) {
        throw new AppError(
          `"${product.name}" mahsulotidan omborda faqat ${product.stock} ta qoldi.`,
          400
        );
      }

      const price = Number(product.price);
      const itemSubtotal = price * ci.quantity;
      subtotal += itemSubtotal;

      return {
        productId: product.id,
        productName: product.name,
        productImage: product.image ?? null,
        price,
        quantity: ci.quantity,
        subtotal: itemSubtotal,
      };
    });

    // 3. Kupon (sodda namuna — haqiqiy tizimda Coupon modeli bo'ladi)
    let discount = 0;
    if (dto.couponCode === 'EXCLUSIVE10') {
      discount = subtotal * 0.1; // 10% chegirma
    }

    const shipping = 0; // Bepul yetkazib berish
    const total = subtotal - discount + shipping;

    // 4. Tranzaksiya ichida buyurtma va elementlarni saqlash + stokni kamaytirish
    const order = await sequelize.transaction(async (t) => {
      const newOrder = await Order.create(
        {
          userId,
          paymentMethod: dto.paymentMethod,
          firstName: dto.billing.firstName,
          lastName: dto.billing.lastName,
          companyName: dto.billing.companyName ?? null,
          streetAddress: dto.billing.streetAddress,
          apartment: dto.billing.apartment ?? null,
          city: dto.billing.city,
          phoneNumber: dto.billing.phoneNumber,
          email: dto.billing.email,
          subtotal,
          shipping,
          discount,
          total,
          couponCode: dto.couponCode ?? null,
        },
        { transaction: t }
      );

      // OrderItem larni saqlash
      await OrderItem.bulkCreate(
        itemSnapshots.map((snap) => ({ ...snap, orderId: newOrder.id })),
        { transaction: t }
      );

      // Har bir mahsulotning stokini kamaytirish
      for (const ci of cartItems) {
        const product = (ci as CartItem & { product: Product }).product;
        await Product.update(
          { stock: product.stock - ci.quantity },
          { where: { id: product.id }, transaction: t }
        );
      }

      // Savatni tozalash
      await CartItem.destroy({ where: { cartId: cart.id }, transaction: t });

      return newOrder;
    });

    // Items bilan birga qaytarish
    return this.getOrderById(userId, order.id);
  }

  /** Foydalanuvchining barcha buyurtmalari */
  async getMyOrders(userId: string): Promise<Order[]> {
    return Order.findAll({
      where: { userId },
      include: [{ model: OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
    });
  }

  /** Bitta buyurtmani ko'rish */
  async getOrderById(userId: string, orderId: string): Promise<Order> {
    const order = await Order.findOne({
      where: { id: orderId, userId },
      include: [{ model: OrderItem, as: 'items' }],
    });
    if (!order) throw new AppError('Buyurtma topilmadi.', 404);
    return order;
  }

  /** Buyurtmani bekor qilish — faqat "pending" holatida mumkin */
  async cancelOrder(userId: string, orderId: string): Promise<Order> {
    const order = await this.getOrderById(userId, orderId);

    if (order.status !== 'pending') {
      throw new AppError(
        'Faqat "pending" holatidagi buyurtmani bekor qilish mumkin.',
        400
      );
    }

    // Stokni qaytarish
    const items = await OrderItem.findAll({ where: { orderId: order.id } });
    await sequelize.transaction(async (t) => {
      for (const item of items) {
        await Product.increment(
          { stock: item.quantity },
          { where: { id: item.productId }, transaction: t }
        );
      }
      await order.update({ status: 'cancelled' }, { transaction: t });
    });

    return order.reload();
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  /** Barcha buyurtmalar (admin) */
  async getAllOrders(): Promise<Order[]> {
    return Order.findAll({
      include: [{ model: OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
    });
  }

  /** Buyurtma statusini o'zgartirish (admin) */
  async updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }],
    });
    if (!order) throw new AppError('Buyurtma topilmadi.', 404);

    if (order.status === 'cancelled') {
      throw new AppError('Bekor qilingan buyurtmaning statusini o\'zgartirib bo\'lmaydi.', 400);
    }

    await order.update({ status });
    return order;
  }
}

export const orderService = new OrderService();
