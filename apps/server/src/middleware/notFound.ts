import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError.js';

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}
