/**
 * Rate Limiting Middleware
 * Protects API endpoints from abuse and brute force attacks
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP/user
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP. Please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  keyGenerator: (req: Request): string => {
    // Use user ID if authenticated, otherwise use IP
    return (req as any).user?.id || req.ip || 'unknown';
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        retryAfter: (req as any).rateLimit?.resetTime,
      },
    });
  },
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 failed attempts per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many failed login attempts. Please try again after 15 minutes.',
    },
  },
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    return req.body?.email || req.ip || 'unknown';
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'AUTH_RATE_LIMIT_EXCEEDED',
        message: 'Too many failed login attempts. Please try again after 15 minutes.',
        retryAfter: (req as any).rateLimit?.resetTime,
      },
    });
  },
});

/**
 * Password reset rate limiter
 * 3 attempts per hour per IP
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    error: {
      code: 'PASSWORD_RESET_RATE_LIMIT_EXCEEDED',
      message: 'Too many password reset attempts. Please try again after 1 hour.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});

/**
 * Data export rate limiter (GDPR)
 * 2 requests per day per user
 */
export const dataExportLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 2,
  message: {
    success: false,
    error: {
      code: 'DATA_EXPORT_RATE_LIMIT_EXCEEDED',
      message: 'You can only request data exports twice per day. Please try again tomorrow.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    return (req as any).user?.id || req.ip || 'unknown';
  },
});

/**
 * Property creation rate limiter
 * 10 properties per hour per user
 */
export const propertyCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      code: 'PROPERTY_CREATION_RATE_LIMIT_EXCEEDED',
      message: 'You can only create 10 properties per hour. Please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    return (req as any).user?.id || 'unknown';
  },
  skipSuccessfulRequests: false,
});

// Legacy exports for backward compatibility
export const createRateLimiter = (
  windowMs = 15 * 60 * 1000,
  max = 100
) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      status: 'error',
      message: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export const authRateLimiter = authLimiter;
