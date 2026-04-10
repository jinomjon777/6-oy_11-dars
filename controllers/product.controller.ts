import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/product.service';

export class ProductController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, search, minPrice, maxPrice, page, limit } = req.query;

      const result = await productService.getAll({
        category: category as string | undefined,
        search: search as string | undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
      });

      res.json({
        status: 'success',
        total: result.count,
        data: result.rows,
      });
    } catch (err) {
      next(err);
    }
  }

  async getDiscounted(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const products = await productService.getDiscounted();
      res.json({ status: 'success', total: products.length, data: products });
    } catch (err) {
      next(err);
    }
  }

  async getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { product, related } = await productService.getById(req.params.id);
      res.json({ status: 'success', data: { product, related } });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.create(req.body);
      res.status(201).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.update(req.params.id, req.body);
      res.json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await productService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

export const productController = new ProductController();
