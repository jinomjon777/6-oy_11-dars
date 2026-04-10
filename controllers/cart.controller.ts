import { Request, Response, NextFunction } from 'express';
import { cartService } from '../services/cart.service';

export class CartController {
  async getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary = await cartService.getCart(req.user!.id);
      res.json({ status: 'success', data: summary });
    } catch (err) {
      next(err);
    }
  }

  async addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { productId, quantity = 1 } = req.body as { productId: string; quantity?: number };
      const summary = await cartService.addItem(req.user!.id, productId, Number(quantity));
      res.status(201).json({ status: 'success', data: summary });
    } catch (err) {
      next(err);
    }
  }

  async updateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { quantity } = req.body as { quantity: number };
      const summary = await cartService.updateItem(req.user!.id, req.params.itemId, Number(quantity));
      res.json({ status: 'success', data: summary });
    } catch (err) {
      next(err);
    }
  }

  async removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary = await cartService.removeItem(req.user!.id, req.params.itemId);
      res.json({ status: 'success', data: summary });
    } catch (err) {
      next(err);
    }
  }

  async clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await cartService.clearCart(req.user!.id);
      res.json({ status: 'success', message: 'Savat tozalandi.' });
    } catch (err) {
      next(err);
    }
  }
}

export const cartController = new CartController();
