
// ════════════════════════════════════════════════════════════════════════════════
// src/middleware/errorHandler.ts
// ════════════════════════════════════════════════════════════════════════════════

import { Request, Response, NextFunction, ErrorRequestHandler } from "express";

export interface AppError extends Error {
  status?: number;
}

export const errorHandler: ErrorRequestHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Internal Server Error" });
};

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  const err: AppError = new Error(`Not found: ${req.originalUrl}`);
  err.status = 404;
  next(err);
};
