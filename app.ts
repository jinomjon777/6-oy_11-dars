import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { connectDatabase } from './config/database';
// Import all models so Sequelize registers them before sync
import './models/user.model';
import './models/refreshToken.model';
import './models/product.model';
import './models/cart.model';
import './models/cartItem.model';
import './models/wishlist.model';
import './models/order.model';
import './models/orderItem.model';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { AppError } from './utils/AppError';

const app: Application = express();

// ─── Global Middlewares ──────────────────────────────────────────────────────
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/', routes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.all('*', (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Route ${req.originalUrl} not found.`, 404));
});

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ───────────────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDatabase();

  app.listen(env.PORT, () => {
    console.log(
      `Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}/api/v1`
    );
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
