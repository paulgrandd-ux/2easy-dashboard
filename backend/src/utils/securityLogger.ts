/**
 * Security Event Logging
 * Tracks authentication attempts, access control violations, and suspicious activities
 */

import { logger } from './logger';

export enum SecurityEvent {
  // Authentication
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILURE = 'login_failure',
  LOGOUT = 'logout',
  PASSWORD_RESET_REQUEST = 'password_reset_request',
  PASSWORD_RESET_SUCCESS = 'password_reset_success',
  PASSWORD_CHANGE = 'password_change',
  
  // Authorization
  UNAUTHORIZED_ACCESS = 'unauthorized_access',
  FORBIDDEN_ACCESS = 'forbidden_access',
  PERMISSION_DENIED = 'permission_denied',
  
  // Account Security
  ACCOUNT_LOCKED = 'account_locked',
  ACCOUNT_UNLOCKED = 'account_unlocked',
  EMAIL_VERIFIED = 'email_verified',
  TWO_FACTOR_ENABLED = 'two_factor_enabled',
  TWO_FACTOR_DISABLED = 'two_factor_disabled',
  
  // Data Access
  SENSITIVE_DATA_ACCESS = 'sensitive_data_access',
  DATA_EXPORT_REQUEST = 'data_export_request',
  DATA_DELETION_REQUEST = 'data_deletion_request',
  
  // Suspicious Activity
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
  INVALID_TOKEN = 'invalid_token',
  CSRF_TOKEN_MISMATCH = 'csrf_token_mismatch',
  SQL_INJECTION_ATTEMPT = 'sql_injection_attempt',
  XSS_ATTEMPT = 'xss_attempt',
  
  // Session Management
  SESSION_CREATED = 'session_created',
  SESSION_EXPIRED = 'session_expired',
  CONCURRENT_SESSION_DETECTED = 'concurrent_session_detected',
}

export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface SecurityLogDetails {
  userId?: string;
  email?: string;
  ip?: string;
  userAgent?: string;
  resource?: string;
  action?: string;
  reason?: string;
  metadata?: Record<string, any>;
}

const severityMap: Record<SecurityEvent, SecuritySeverity> = {
  // Low severity
  [SecurityEvent.LOGIN_SUCCESS]: SecuritySeverity.LOW,
  [SecurityEvent.LOGOUT]: SecuritySeverity.LOW,
  [SecurityEvent.EMAIL_VERIFIED]: SecuritySeverity.LOW,
  [SecurityEvent.SESSION_CREATED]: SecuritySeverity.LOW,
  [SecurityEvent.SESSION_EXPIRED]: SecuritySeverity.LOW,
  
  // Medium severity
  [SecurityEvent.LOGIN_FAILURE]: SecuritySeverity.MEDIUM,
  [SecurityEvent.PASSWORD_RESET_REQUEST]: SecuritySeverity.MEDIUM,
  [SecurityEvent.PASSWORD_RESET_SUCCESS]: SecuritySeverity.MEDIUM,
  [SecurityEvent.PASSWORD_CHANGE]: SecuritySeverity.MEDIUM,
  [SecurityEvent.TWO_FACTOR_ENABLED]: SecuritySeverity.MEDIUM,
  [SecurityEvent.TWO_FACTOR_DISABLED]: SecuritySeverity.MEDIUM,
  [SecurityEvent.UNAUTHORIZED_ACCESS]: SecuritySeverity.MEDIUM,
  [SecurityEvent.RATE_LIMIT_EXCEEDED]: SecuritySeverity.MEDIUM,
  [SecurityEvent.INVALID_TOKEN]: SecuritySeverity.MEDIUM,
  [SecurityEvent.CONCURRENT_SESSION_DETECTED]: SecuritySeverity.MEDIUM,
  [SecurityEvent.DATA_EXPORT_REQUEST]: SecuritySeverity.MEDIUM,
  
  // High severity
  [SecurityEvent.FORBIDDEN_ACCESS]: SecuritySeverity.HIGH,
  [SecurityEvent.PERMISSION_DENIED]: SecuritySeverity.HIGH,
  [SecurityEvent.ACCOUNT_LOCKED]: SecuritySeverity.HIGH,
  [SecurityEvent.ACCOUNT_UNLOCKED]: SecuritySeverity.HIGH,
  [SecurityEvent.SENSITIVE_DATA_ACCESS]: SecuritySeverity.HIGH,
  [SecurityEvent.DATA_DELETION_REQUEST]: SecuritySeverity.HIGH,
  [SecurityEvent.CSRF_TOKEN_MISMATCH]: SecuritySeverity.HIGH,
  
  // Critical severity
  [SecurityEvent.SQL_INJECTION_ATTEMPT]: SecuritySeverity.CRITICAL,
  [SecurityEvent.XSS_ATTEMPT]: SecuritySeverity.CRITICAL,
};

/**
 * Log a security event
 */
export function logSecurityEvent(
  event: SecurityEvent,
  details: SecurityLogDetails
): void {
  const severity = severityMap[event];
  const logLevel = severity === SecuritySeverity.CRITICAL || severity === SecuritySeverity.HIGH 
    ? 'error' 
    : severity === SecuritySeverity.MEDIUM 
    ? 'warn' 
    : 'info';

  const logEntry = {
    timestamp: new Date().toISOString(),
    event,
    severity,
    userId: details.userId || 'anonymous',
    email: details.email,
    ip: details.ip,
    userAgent: details.userAgent,
    resource: details.resource,
    action: details.action,
    reason: details.reason,
    ...details.metadata,
  };

  // Log to Winston
  logger.log(logLevel, `Security Event: ${event}`, logEntry);

  // For critical events, also send alerts (implement based on your alert system)
  if (severity === SecuritySeverity.CRITICAL) {
    alertCriticalSecurityEvent(event, logEntry);
  }
}

/**
 * Alert critical security events
 * Implement based on your alerting system (email, Slack, PagerDuty, etc.)
 */
function alertCriticalSecurityEvent(
  event: SecurityEvent,
  details: Record<string, any>
): void {
  // TODO: Implement alerting (email, Slack, PagerDuty, etc.)
  logger.error('CRITICAL SECURITY EVENT - ALERT REQUIRED', {
    event,
    details,
  });
}

/**
 * Helper to extract request details
 */
export function getRequestDetails(req: any): Pick<SecurityLogDetails, 'ip' | 'userAgent'> {
  return {
    ip: req.ip || req.connection?.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown',
  };
}

/**
 * Middleware to log all authentication attempts
 */
export function logAuthAttempt(success: boolean) {
  return (req: any, res: any, next: any) => {
    const event = success ? SecurityEvent.LOGIN_SUCCESS : SecurityEvent.LOGIN_FAILURE;
    
    logSecurityEvent(event, {
      userId: req.user?.id,
      email: req.body?.email,
      ...getRequestDetails(req),
    });

    next();
  };
}

/**
 * Middleware to log unauthorized access attempts
 */
export function logUnauthorizedAccess(req: any, resource?: string): void {
  logSecurityEvent(SecurityEvent.UNAUTHORIZED_ACCESS, {
    userId: req.user?.id,
    resource: resource || req.path,
    action: req.method,
    ...getRequestDetails(req),
  });
}

/**
 * Middleware to log forbidden access attempts
 */
export function logForbiddenAccess(req: any, resource?: string, reason?: string): void {
  logSecurityEvent(SecurityEvent.FORBIDDEN_ACCESS, {
    userId: req.user?.id,
    resource: resource || req.path,
    action: req.method,
    reason,
    ...getRequestDetails(req),
  });
}
