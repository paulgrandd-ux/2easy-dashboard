/**
 * CSRF Protection Middleware
 * Protects against Cross-Site Request Forgery attacks
 */

import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { logSecurityEvent, SecurityEvent } from '../utils/securityLogger';

/**
 * Generate CSRF token
 */
export function generateCSRFToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * CSRF token storage (in production, use Redis or database)
 */
const csrfTokens = new Map<string, { token: string; expiresAt: number }>();

/**
 * Middleware to generate and attach CSRF token to session
 */
export function csrfTokenGenerator(req: any, res: Response, next: NextFunction): void {
  // Generate CSRF token if not exists for this session
  const sessionId = req.user?.id || req.sessionID || req.ip;
  
  if (!sessionId) {
    return next();
  }

  const existingToken = csrfTokens.get(sessionId);
  
  // Check if token exists and is not expired
  if (existingToken && existingToken.expiresAt > Date.now()) {
    req.csrfToken = existingToken.token;
    res.setHeader('X-CSRF-Token', existingToken.token);
    return next();
  }

  // Generate new token
  const token = generateCSRFToken();
  const expiresAt = Date.now() + 3600000; // 1 hour

  csrfTokens.set(sessionId, { token, expiresAt });
  req.csrfToken = token;
  res.setHeader('X-CSRF-Token', token);

  next();
}

/**
 * Middleware to validate CSRF token
 * Apply to state-changing operations (POST, PUT, PATCH, DELETE)
 */
export function csrfProtection(req: any, res: Response, next: NextFunction): void {
  // Skip for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Skip for non-browser requests (API clients with valid API keys)
  // This is a simple check - enhance based on your auth strategy
  const apiKey = req.get('X-API-Key');
  if (apiKey) {
    // TODO: Validate API key
    return next();
  }

  const sessionId = req.user?.id || req.sessionID || req.ip;
  const providedToken = req.get('X-CSRF-Token') || req.body?._csrf;

  if (!sessionId || !providedToken) {
    logSecurityEvent(SecurityEvent.CSRF_TOKEN_MISMATCH, {
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      resource: req.path,
      reason: 'Missing CSRF token',
    });

    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_TOKEN_MISSING',
        message: 'CSRF token is required',
      },
    });
  }

  const storedToken = csrfTokens.get(sessionId);

  if (!storedToken || storedToken.token !== providedToken) {
    logSecurityEvent(SecurityEvent.CSRF_TOKEN_MISMATCH, {
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      resource: req.path,
      reason: 'Invalid CSRF token',
    });

    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_TOKEN_INVALID',
        message: 'Invalid CSRF token',
      },
    });
  }

  // Check if token is expired
  if (storedToken.expiresAt < Date.now()) {
    csrfTokens.delete(sessionId);

    logSecurityEvent(SecurityEvent.CSRF_TOKEN_MISMATCH, {
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      resource: req.path,
      reason: 'Expired CSRF token',
    });

    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_TOKEN_EXPIRED',
        message: 'CSRF token has expired. Please refresh and try again.',
      },
    });
  }

  next();
}

/**
 * Cleanup expired CSRF tokens
 * Run periodically (e.g., every hour)
 */
export function cleanupExpiredCSRFTokens(): void {
  const now = Date.now();
  for (const [sessionId, token] of csrfTokens.entries()) {
    if (token.expiresAt < now) {
      csrfTokens.delete(sessionId);
    }
  }
}

// Cleanup expired tokens every hour
setInterval(cleanupExpiredCSRFTokens, 3600000);
