import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export function validateOrigin(req: Request, res: Response, next: NextFunction) {
  // Allow requests in test environment or non-browser test scripts if origin is absent
  const origin = req.headers.origin || req.headers.referer;

  if (env.NODE_ENV === 'development' && !origin) {
    return next();
  }

  if (!origin) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_ORIGIN_MISMATCH',
        message: 'Origin header is required for cookie-authenticated state operations.',
      },
    });
  }

  try {
    const originUrl = new URL(origin);
    const trustedUrl = new URL(env.APP_FRONTEND_URL);

    if (originUrl.origin !== trustedUrl.origin) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'CSRF_ORIGIN_MISMATCH',
          message: `Request origin '${origin}' does not match trusted host.`,
        },
      });
    }

    next();
  } catch {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_ORIGIN_MISMATCH',
        message: 'Invalid origin header provided.',
      },
    });
  }
}
