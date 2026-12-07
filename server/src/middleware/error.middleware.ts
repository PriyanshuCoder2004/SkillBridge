import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      issue: e.message,
    }));

    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Request payload failed schema validation.',
        details,
      },
    });
  }

  // Handle Prisma Unique Constraint Violation
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target || 'field';
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_ENTRY',
          message: `An account or record with this ${target} already exists.`,
        },
      });
    }

    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FOREIGN_KEY_VIOLATION',
          message: 'Referenced related record does not exist.',
        },
      });
    }
  }

  // Handle Database Connection Failures / Timeout / Idle Socket Close
  if (
    err instanceof Prisma.PrismaClientInitializationError ||
    (err instanceof Prisma.PrismaClientKnownRequestError && (err.code === 'P1001' || err.code === 'P1002' || err.code === 'P1017')) ||
    (typeof err?.message === 'string' &&
      (err.message.includes("Can't reach database") ||
        err.message.includes('Server has closed the connection') ||
        err.message.includes('connect_timeout') ||
        err.message.includes('ETIMEDOUT') ||
        err.message.includes('ECONNRESET')))
  ) {
    console.error('[Database Connection Error]:', err.message);
    return res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database server is currently waking up or unreachable. Please retry in a few seconds.',
      },
    });
  }

  console.error('Unhandled Server Error:', err);

  const isDev = env.NODE_ENV !== 'production';
  return res.status(500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: isDev && err?.message ? err.message : 'An unexpected internal error occurred.',
    },
  });
}
