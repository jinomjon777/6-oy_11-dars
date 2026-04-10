import { Op } from 'sequelize';
import { Product } from '../models/product.model';
import { AppError } from '../utils/AppError';

export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  oldPrice?: number;
  image?: string;
  category: string;
  stock?: number;
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export interface ProductQuery {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export class ProductService {
  async getAll(query: ProductQuery): Promise<{ rows: Product[]; count: number }> {
    const { category, search, minPrice, maxPrice, page = 1, limit = 12 } = query;

    const where: Record<string, unknown> = {};

    if (category) where.category = category;

    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {
        ...(minPrice !== undefined ? { [Op.gte]: minPrice } : {}),
        ...(maxPrice !== undefined ? { [Op.lte]: maxPrice } : {}),
      };
    }

    const offset = (page - 1) * limit;

    return Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });
  }

  async getDiscounted(): Promise<Product[]> {
    return Product.findAll({
      where: {
        oldPrice: { [Op.ne]: null },
      },
      order: [['createdAt', 'DESC']],
    });
  }

  async getById(id: string): Promise<{ product: Product; related: Product[] }> {
    const product = await Product.findByPk(id);
    if (!product) throw new AppError('Mahsulot topilmadi.', 404);

    const related = await Product.findAll({
      where: {
        category: product.category,
        id: { [Op.ne]: id },
      },
      limit: 4,
      order: [['rating', 'DESC']],
    });

    return { product, related };
  }

  async create(dto: CreateProductDto): Promise<Product> {
    return Product.create({
      name: dto.name,
      description: dto.description ?? null,
      price: dto.price,
      oldPrice: dto.oldPrice ?? null,
      image: dto.image ?? null,
      category: dto.category,
      stock: dto.stock ?? 0,
    });
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const { product } = await this.getById(id);
    await product.update(dto);
    return product;
  }

  async remove(id: string): Promise<void> {
    const { product } = await this.getById(id);
    await product.destroy();
  }
}

export const productService = new ProductService();
