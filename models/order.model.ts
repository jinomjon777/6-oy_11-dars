import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';
import { User } from './user.model';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cash_on_delivery' | 'bank';

export class Order extends Model<
  InferAttributes<Order>,
  InferCreationAttributes<Order>
> {
  declare id: CreationOptional<string>;
  declare userId: string;
  declare status: CreationOptional<OrderStatus>;
  declare paymentMethod: PaymentMethod;

  // Yetkazib berish manzili
  declare firstName: string;
  declare lastName: string;
  declare companyName: CreationOptional<string | null>;
  declare streetAddress: string;
  declare apartment: CreationOptional<string | null>;
  declare city: string;
  declare phoneNumber: string;
  declare email: string;

  // Narxlar
  declare subtotal: number;
  declare shipping: number;
  declare discount: CreationOptional<number>;
  declare total: number;

  declare couponCode: CreationOptional<string | null>;

  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Order.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: User, key: 'id' },
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
      defaultValue: 'pending',
    },
    paymentMethod: {
      type: DataTypes.ENUM('cash_on_delivery', 'bank'),
      allowNull: false,
    },
    firstName: { type: DataTypes.STRING(100), allowNull: false },
    lastName: { type: DataTypes.STRING(100), allowNull: false },
    companyName: { type: DataTypes.STRING(200), allowNull: true, defaultValue: null },
    streetAddress: { type: DataTypes.STRING(300), allowNull: false },
    apartment: { type: DataTypes.STRING(200), allowNull: true, defaultValue: null },
    city: { type: DataTypes.STRING(100), allowNull: false },
    phoneNumber: { type: DataTypes.STRING(30), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    shipping: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    couponCode: { type: DataTypes.STRING(50), allowNull: true, defaultValue: null },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'orders',
    modelName: 'Order',
  }
);

User.hasMany(Order, { foreignKey: 'userId', as: 'orders', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
