import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

interface ErrorResponse {
  status: string;
  message: string;
  stack?: string;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    const body: ErrorResponse = {
      status: 'error',
      message: err.message,
    };
    if (env.NODE_ENV === 'development') {
      body.stack = err.stack;
    }
    res.status(err.statusCode).json(body);
    return;
  }

  // Sequelize unique constraint violation
  if ((err as NodeJS.ErrnoException).name === 'SequelizeUniqueConstraintError') {
    res.status(409).json({ status: 'error', message: 'Email already in use.' });
    return;
  }

  // Sequelize validation error
  if ((err as NodeJS.ErrnoException).name === 'SequelizeValidationError') {
    res.status(422).json({ status: 'error', message: err.message });
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ status: 'error', message: 'Invalid token.' });
    return;
  }
  if (err.name === 'TokenExpiredError') {
    res.status(401).json({ status: 'error', message: 'Token expired.' });
    return;
  }

  // Unexpected errors
  console.error('Unhandled error:', err);
  const body: ErrorResponse = {
    status: 'error',
    message: env.NODE_ENV === 'production' ? 'Internal server error.' : err.message,
  };
  if (env.NODE_ENV === 'development') {
    body.stack = err.stack;
  }
  res.status(500).json(body);
}
