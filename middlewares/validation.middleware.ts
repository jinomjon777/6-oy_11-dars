import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { AppError } from '../utils/AppError';

/**
 * Runs an array of express-validator chains and then checks for errors.
 * Usage: validate([body('email').isEmail(), ...])
 */
export function validate(chains: ValidationChain[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    // Run all validation chains
    await Promise.all(chains.map((chain) => chain.run(req)));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors
        .array()
        .map((e) => e.msg)
        .join(', ');
      return next(new AppError(messages, 422));
    }

    next();
  };
}
