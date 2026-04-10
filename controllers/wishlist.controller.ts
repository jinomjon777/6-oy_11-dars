import { Request, Response, NextFunction } from 'express';
import { wishlistService } from '../services/wishlist.service';

export class WishlistController {
  async getWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const products = await wishlistService.getWishlist(req.user!.id);
      res.json({ status: 'success', total: products.length, data: products });
    } catch (err) {
      next(err);
    }
  }

  async addToWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { productId } = req.body as { productId: string };
      await wishlistService.addToWishlist(req.user!.id, productId);
      res.status(201).json({ status: 'success', message: 'Wishlistga qo\'shildi.' });
    } catch (err) {
      next(err);
    }
  }

  async removeFromWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await wishlistService.removeFromWishlist(req.user!.id, req.params.productId);
      res.json({ status: 'success', message: 'Wishlistdan o\'chirildi.' });
    } catch (err) {
      next(err);
    }
  }

  async clearWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await wishlistService.clearWishlist(req.user!.id);
      res.json({ status: 'success', message: 'Wishlist tozalandi.' });
    } catch (err) {
      next(err);
    }
  }
}

export const wishlistController = new WishlistController();
