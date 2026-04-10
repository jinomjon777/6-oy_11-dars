import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

export class Product extends Model<
  InferAttributes<Product, { omit: 'inStock' | 'discountTimeLeft' }>,
  InferCreationAttributes<Product, { omit: 'inStock' | 'discountTimeLeft' }>
> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare price: number;
  declare oldPrice: CreationOptional<number | null>;
  declare image: CreationOptional<string | null>;
  declare category: string;
  declare stock: CreationOptional<number>;
  declare rating: CreationOptional<number>;
  declare reviewCount: CreationOptional<number>;
  declare discountEndsAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  get inStock(): boolean {
    return (this.stock ?? 0) > 0;
  }

  /** Chegirma tugashiga qancha vaqt qolganini qaytaradi (soniyalarda) */
  get discountTimeLeft(): number | null {
    if (!this.discountEndsAt || !this.oldPrice) return null;
    const ms = new Date(this.discountEndsAt).getTime() - Date.now();
    return ms > 0 ? Math.floor(ms / 1000) : 0;
  }
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    oldPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: null,
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
      defaultValue: null,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      defaultValue: 0,
    },
    reviewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    discountEndsAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'products',
    modelName: 'Product',
  }
);
