import { Wishlist } from '../models/wishlist.model';
import { Product } from '../models/product.model';
import { AppError } from '../utils/AppError';

export class WishlistService {
  async getWishlist(userId: string): Promise<Product[]> {
    const items = await Wishlist.findAll({
      where: { userId },
      include: [{ model: Product, as: 'product' }],
      order: [['createdAt', 'DESC']],
    });

    return items.map((w) => (w as Wishlist & { product: Product }).product);
  }

  async addToWishlist(userId: string, productId: string): Promise<void> {
    const product = await Product.findByPk(productId);
    if (!product) throw new AppError('Mahsulot topilmadi.', 404);

    const existing = await Wishlist.findOne({ where: { userId, productId } });
    if (existing) throw new AppError('Mahsulot allaqachon wishlistda bor.', 409);

    await Wishlist.create({ userId, productId });
  }

  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    const item = await Wishlist.findOne({ where: { userId, productId } });
    if (!item) throw new AppError('Wishlistda bunday mahsulot yo\'q.', 404);
    await item.destroy();
  }

  async clearWishlist(userId: string): Promise<void> {
    await Wishlist.destroy({ where: { userId } });
  }
}

export const wishlistService = new WishlistService();
