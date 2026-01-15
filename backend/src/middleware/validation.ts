/**
 * Input Validation Middleware using Zod
 * Validates and sanitizes all user inputs to prevent injection attacks
 */

import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { logSecurityEvent, SecurityEvent } from '../utils/securityLogger';

// Common validation patterns
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const postalCodeRegex = /^\d{5}$/;
const phoneRegex = /^\+?[\d\s-()]+$/;
const urlRegex = /^https?:\/\/.+/;

// Sanitization helpers
const sanitizeString = (str: string) => str.trim().replace(/<script>/gi, '');

// ========================================
// Authentication Schemas
// ========================================

export const signupSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .max(255, 'Email too long')
    .email('Invalid email format')
    .regex(emailRegex, 'Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Invalid characters in name')
    .transform(sanitizeString)
    .optional(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email format')
    .regex(emailRegex, 'Invalid email format'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128, 'Password too long'),
});

export const passwordResetSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email format')
    .regex(emailRegex, 'Invalid email format'),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
});

// ========================================
// Property Schemas
// ========================================

export const createPropertySchema = z.object({
  address: z.object({
    street: z
      .string()
      .min(1, 'Street address is required')
      .max(200, 'Street address too long')
      .regex(/^[a-zA-Z0-9\s,.-]+$/, 'Invalid characters in street address')
      .transform(sanitizeString),
    city: z
      .string()
      .min(1, 'City is required')
      .max(100, 'City name too long')
      .regex(/^[a-zA-Z\s-]+$/, 'Invalid characters in city name')
      .transform(sanitizeString),
    postal_code: z
      .string()
      .min(1, 'Postal code is required')
      .regex(postalCodeRegex, 'Postal code must be 5 digits'),
    country: z
      .string()
      .min(1, 'Country is required')
      .max(100, 'Country name too long')
      .regex(/^[a-zA-Z\s-]+$/, 'Invalid characters in country name')
      .transform(sanitizeString)
      .default('Germany'),
  }),
  property_type: z.enum(['apartment', 'house', 'commercial'], {
    errorMap: () => ({ message: 'Property type must be apartment, house, or commercial' }),
  }),
  bedrooms: z
    .number()
    .int('Bedrooms must be a whole number')
    .min(0, 'Bedrooms cannot be negative')
    .max(50, 'Too many bedrooms')
    .optional()
    .nullable(),
  bathrooms: z
    .number()
    .int('Bathrooms must be a whole number')
    .min(0, 'Bathrooms cannot be negative')
    .max(50, 'Too many bathrooms')
    .optional()
    .nullable(),
  usable_area_sqm: z
    .number()
    .positive('Usable area must be positive')
    .min(1, 'Usable area must be at least 1 square meter')
    .max(10000, 'Usable area too large'),
  construction_year: z
    .number()
    .int('Construction year must be a whole number')
    .min(1800, 'Construction year too old')
    .max(new Date().getFullYear() + 2, 'Construction year cannot be in the future'),
  purchase_price: z
    .number()
    .positive('Purchase price must be positive')
    .max(1000000000, 'Purchase price too large')
    .optional()
    .nullable(),
  purchase_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Purchase date must be in YYYY-MM-DD format')
    .refine((date) => new Date(date) <= new Date(), 'Purchase date cannot be in the future')
    .optional()
    .nullable(),
  is_rented: z.boolean().default(false),
  monthly_rent: z
    .number()
    .positive('Monthly rent must be positive')
    .max(1000000, 'Monthly rent too large')
    .optional()
    .nullable(),
});

export const updatePropertySchema = createPropertySchema.partial();

// ========================================
// Query Parameter Schemas
// ========================================

export const paginationSchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a number')
    .transform(Number)
    .refine((n) => n >= 1, 'Page must be at least 1')
    .default('1'),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform(Number)
    .refine((n) => n >= 1 && n <= 100, 'Limit must be between 1 and 100')
    .default('10'),
  sort: z
    .enum(['created_at', 'updated_at', 'purchase_price', 'monthly_rent'])
    .default('created_at')
    .optional(),
  order: z
    .enum(['asc', 'desc'])
    .default('desc')
    .optional(),
});

export const propertyIdSchema = z.object({
  id: z
    .string()
    .uuid('Invalid property ID format'),
});

// ========================================
// User Profile Schemas
// ========================================

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Invalid characters in name')
    .transform(sanitizeString)
    .optional(),
  phone: z
    .string()
    .regex(phoneRegex, 'Invalid phone number format')
    .optional()
    .nullable(),
  avatar_url: z
    .string()
    .url('Invalid avatar URL')
    .regex(urlRegex, 'Avatar must be an HTTP(S) URL')
    .optional()
    .nullable(),
});

// ========================================
// Middleware Factory
// ========================================

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Validation middleware factory
 * Validates request data against a Zod schema
 */
export function validate(
  schema: z.ZodSchema,
  target: ValidationTarget = 'body'
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate and parse the data
      const validated = await schema.parseAsync(req[target]);
      
      // Replace request data with validated and sanitized data
      req[target] = validated;
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Log potential injection attempts
        const hasInjectionAttempt = error.errors.some(
          (err) => err.message.includes('Invalid characters') || 
                   err.message.includes('Invalid format')
        );

        if (hasInjectionAttempt) {
          logSecurityEvent(SecurityEvent.XSS_ATTEMPT, {
            userId: (req as any).user?.id,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            resource: req.path,
            metadata: { validationErrors: error.errors },
          });
        }

        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input data',
            details: error.errors.map((err) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        });
      }

      // Unexpected error
      next(error);
    }
  };
}

// ========================================
// SQL Injection Detection
// ========================================

const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
  /(UNION.*SELECT)/i,
  /(;\s*(DROP|DELETE|UPDATE))/i,
  /('|"|;|--|\/\*|\*\/|xp_)/i,
];

/**
 * Check if string contains potential SQL injection
 */
export function detectSQLInjection(input: string): boolean {
  return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}

/**
 * Middleware to detect SQL injection attempts
 */
export function sqlInjectionDetection(req: Request, res: Response, next: NextFunction): void {
  const checkObject = (obj: any, path: string = ''): boolean => {
    if (typeof obj === 'string') {
      if (detectSQLInjection(obj)) {
        logSecurityEvent(SecurityEvent.SQL_INJECTION_ATTEMPT, {
          userId: (req as any).user?.id,
          ip: req.ip,
          userAgent: req.get('user-agent'),
          resource: req.path,
          metadata: { field: path, value: obj },
        });
        return true;
      }
    } else if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        if (checkObject(obj[key], path ? `${path}.${key}` : key)) {
          return true;
        }
      }
    }
    return false;
  };

  if (checkObject(req.body) || checkObject(req.query) || checkObject(req.params)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_INPUT',
        message: 'Invalid input detected',
      },
    });
  }

  next();
}
