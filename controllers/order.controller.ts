import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/order.service';
import { OrderStatus, PaymentMethod } from '../models/order.model';

export class OrderController {
  /** POST /orders — Savatdan buyurtma berish */
  async placeOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { billing, paymentMethod, couponCode } = req.body as {
        billing: {
          firstName: string;
          lastName: string;
          companyName?: string;
          streetAddress: string;
          apartment?: string;
          city: string;
          phoneNumber: string;
          email: string;
        };
        paymentMethod: PaymentMethod;
        couponCode?: string;
      };

      const order = await orderService.placeOrder(req.user!.id, {
        billing,
        paymentMethod,
        couponCode,
      });

      res.status(201).json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }

  /** GET /orders — O'z buyurtmalarini ko'rish */
  async getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const orders = await orderService.getMyOrders(req.user!.id);
      res.json({ status: 'success', total: orders.length, data: orders });
    } catch (err) {
      next(err);
    }
  }

  /** GET /orders/:id — Bitta buyurtmani ko'rish */
  async getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.getOrderById(req.user!.id, req.params.id);
      res.json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }

  /** PATCH /orders/:id/cancel — Buyurtmani bekor qilish */
  async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.cancelOrder(req.user!.id, req.params.id);
      res.json({ status: 'success', message: 'Buyurtma bekor qilindi.', data: order });
    } catch (err) {
      next(err);
    }
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  /** GET /orders/admin/all — Barcha buyurtmalar (admin) */
  async getAllOrders(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const orders = await orderService.getAllOrders();
      res.json({ status: 'success', total: orders.length, data: orders });
    } catch (err) {
      next(err);
    }
  }

  /** PATCH /orders/admin/:id/status — Status o'zgartirish (admin) */
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.body as { status: OrderStatus };
      const order = await orderService.updateStatus(req.params.id, status);
      res.json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }
}

export const orderController = new OrderController();
