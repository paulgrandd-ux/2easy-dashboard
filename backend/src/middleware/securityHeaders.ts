/**
 * Security Headers Middleware
 * Implements security headers to protect against common web vulnerabilities
 */

import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';

/**
 * Content Security Policy configuration
 * Prevents XSS attacks by controlling resource loading
 */
export const cspConfig = helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: [
      "'self'",
      // Allow Vercel analytics in production
      process.env.NODE_ENV === 'production' ? 'https://vercel.live' : '',
    ].filter(Boolean),
    styleSrc: ["'self'", "'unsafe-inline'"], // unsafe-inline needed for Tailwind
    imgSrc: [
      "'self'",
      'data:',
      'https:', // Allow images from any HTTPS source
    ],
    fontSrc: ["'self'", 'data:'],
    connectSrc: [
      "'self'",
      process.env.SUPABASE_URL || '',
      // Add other API endpoints as needed
    ].filter(Boolean),
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
  },
});

/**
 * Strict Transport Security
 * Forces HTTPS connections
 */
export const hstsConfig = helmet.hsts({
  maxAge: 31536000, // 1 year
  includeSubDomains: true,
  preload: true,
});

/**
 * X-Frame-Options
 * Prevents clickjacking attacks
 */
export const frameGuard = helmet.frameguard({
  action: 'deny',
});

/**
 * X-Content-Type-Options
 * Prevents MIME type sniffing
 */
export const noSniff = helmet.noSniff();

/**
 * X-XSS-Protection
 * Enables XSS filter in browsers
 */
export const xssFilter = helmet.xssFilter();

/**
 * Referrer-Policy
 * Controls referrer information
 */
export const referrerPolicy = helmet.referrerPolicy({
  policy: 'strict-origin-when-cross-origin',
});

/**
 * Permissions-Policy
 * Controls browser features
 */
export function permissionsPolicy(req: Request, res: Response, next: NextFunction): void {
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(self), microphone=(), camera=()'
  );
  next();
}

/**
 * Apply all security headers
 */
export function applySecurityHeaders(app: any): void {
  // Use helmet with all recommended headers
  app.use(
    helmet({
      contentSecurityPolicy: process.env.NODE_ENV === 'production',
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // Additional custom headers
  app.use(permissionsPolicy);

  // Disable X-Powered-By header
  app.disable('x-powered-by');
}

/**
 * CORS configuration
 */
export const corsOptions = {
  origin: function (origin: string | undefined, callback: Function) {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      process.env.PRODUCTION_URL || 'https://your-domain.com',
    ];

    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  maxAge: 86400, // 24 hours
};
