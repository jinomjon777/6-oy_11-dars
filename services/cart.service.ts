import { Cart } from '../models/cart.model';
import { CartItem } from '../models/cartItem.model';
import { Product } from '../models/product.model';
import { AppError } from '../utils/AppError';

export interface CartSummary {
  items: CartItemDetail[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface CartItemDetail {
  cartItemId: string;
  productId: string;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  subtotal: number;
}

export class CartService {
  /** Foydalanuvchining savatini oladi yoki yaratadi */
  private async getOrCreateCart(userId: string): Promise<Cart> {
    const [cart] = await Cart.findOrCreate({ where: { userId } });
    return cart;
  }

  /** Savatdagi barcha mahsulotlarni va umumiy narxni qaytaradi */
  async getCart(userId: string): Promise<CartSummary> {
    const cart = await this.getOrCreateCart(userId);

    const items = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [{ model: Product, as: 'product' }],
    });

    const itemDetails: CartItemDetail[] = items.map((item) => {
      const product = (item as CartItem & { product: Product }).product;
      const price = Number(product.price);
      const quantity = item.quantity;
      return {
        cartItemId: item.id,
        productId: product.id,
        name: product.name,
        image: product.image ?? null,
        price,
        quantity,
        subtotal: price * quantity,
      };
    });

    const subtotal = itemDetails.reduce((sum, i) => sum + i.subtotal, 0);
    const shipping = subtotal > 0 ? 0 : 0; // Free shipping
    const total = subtotal + shipping;

    return { items: itemDetails, subtotal, shipping, total };
  }

  /** Savatga mahsulot qo'shadi. Agar mavjud bo'lsa miqdorini oshiradi */
  async addItem(userId: string, productId: string, quantity: number): Promise<CartSummary> {
    if (quantity < 1) throw new AppError('Miqdor 1 dan kam bo\'lishi mumkin emas.', 400);

    const product = await Product.findByPk(productId);
    if (!product) throw new AppError('Mahsulot topilmadi.', 404);
    if (product.stock < quantity) {
      throw new AppError(`Omborda faqat ${product.stock} ta mavjud.`, 400);
    }

    const cart = await this.getOrCreateCart(userId);

    const existing = await CartItem.findOne({ where: { cartId: cart.id, productId } });

    if (existing) {
      const newQty = existing.quantity + quantity;
      if (product.stock < newQty) {
        throw new AppError(`Omborda faqat ${product.stock} ta mavjud.`, 400);
      }
      existing.quantity = newQty;
      await existing.save();
    } else {
      await CartItem.create({ cartId: cart.id, productId, quantity });
    }

    return this.getCart(userId);
  }

  /** Savat elementining miqdorini yangilaydi */
  async updateItem(userId: string, cartItemId: string, quantity: number): Promise<CartSummary> {
    if (quantity < 1) throw new AppError('Miqdor 1 dan kam bo\'lishi mumkin emas.', 400);

    const cart = await this.getOrCreateCart(userId);
    const item = await CartItem.findOne({ where: { id: cartItemId, cartId: cart.id } });
    if (!item) throw new AppError('Savat elementi topilmadi.', 404);

    const product = await Product.findByPk(item.productId);
    if (product && product.stock < quantity) {
      throw new AppError(`Omborda faqat ${product.stock} ta mavjud.`, 400);
    }

    item.quantity = quantity;
    await item.save();

    return this.getCart(userId);
  }

  /** Savatdan bitta mahsulotni o'chiradi */
  async removeItem(userId: string, cartItemId: string): Promise<CartSummary> {
    const cart = await this.getOrCreateCart(userId);
    const item = await CartItem.findOne({ where: { id: cartItemId, cartId: cart.id } });
    if (!item) throw new AppError('Savat elementi topilmadi.', 404);

    await item.destroy();
    return this.getCart(userId);
  }

  /** Savatni to'liq tozalaydi */
  async clearCart(userId: string): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await CartItem.destroy({ where: { cartId: cart.id } });
  }
}

export const cartService = new CartService();
