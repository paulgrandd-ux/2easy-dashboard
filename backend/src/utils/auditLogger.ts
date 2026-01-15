/**
 * Audit Logging System
 * Tracks critical operations for compliance and security
 */

import { logger } from './logger';

export enum AuditAction {
  // User Management
  USER_CREATED = 'user_created',
  USER_UPDATED = 'user_updated',
  USER_DELETED = 'user_deleted',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  PASSWORD_CHANGED = 'password_changed',
  EMAIL_CHANGED = 'email_changed',
  
  // Property Management
  PROPERTY_CREATED = 'property_created',
  PROPERTY_UPDATED = 'property_updated',
  PROPERTY_DELETED = 'property_deleted',
  PROPERTY_VIEWED = 'property_viewed',
  
  // Data Access
  DATA_EXPORTED = 'data_exported',
  DATA_DOWNLOADED = 'data_downloaded',
  REPORT_GENERATED = 'report_generated',
  
  // Financial
  PAYMENT_PROCESSED = 'payment_processed',
  SUBSCRIPTION_CHANGED = 'subscription_changed',
  
  // Admin Actions
  ADMIN_ACCESS = 'admin_access',
  SETTINGS_CHANGED = 'settings_changed',
  PERMISSION_GRANTED = 'permission_granted',
  PERMISSION_REVOKED = 'permission_revoked',
  
  // Account Actions
  ACCOUNT_LOCKED = 'account_locked',
  ACCOUNT_UNLOCKED = 'account_unlocked',
  ACCOUNT_DELETED = 'account_deleted',
}

export interface AuditLogEntry {
  timestamp: string;
  action: AuditAction;
  userId: string;
  userEmail?: string;
  ip?: string;
  userAgent?: string;
  resource?: string;
  resourceId?: string;
  oldValue?: any;
  newValue?: any;
  status: 'success' | 'failure' | 'error';
  errorMessage?: string;
  metadata?: Record<string, any>;
}

/**
 * Log an audit event
 */
export function logAuditEvent(
  action: AuditAction,
  details: Omit<AuditLogEntry, 'timestamp' | 'action'>
): void {
  const auditEntry: AuditLogEntry = {
    timestamp: new Date().toISOString(),
    action,
    ...details,
  };

  // Log to Winston
  logger.info('Audit Event', auditEntry);

  // In production, also store in database for compliance
  storeAuditLog(auditEntry);
}

/**
 * Store audit log in database
 * For production, implement database storage
 */
async function storeAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    // TODO: Implement database storage
    // await supabase.from('audit_logs').insert({
    //   timestamp: entry.timestamp,
    //   action: entry.action,
    //   user_id: entry.userId,
    //   user_email: entry.userEmail,
    //   ip: entry.ip,
    //   user_agent: entry.userAgent,
    //   resource: entry.resource,
    //   resource_id: entry.resourceId,
    //   old_value: entry.oldValue,
    //   new_value: entry.newValue,
    //   status: entry.status,
    //   error_message: entry.errorMessage,
    //   metadata: entry.metadata,
    // });
  } catch (error) {
    logger.error('Failed to store audit log', { error, entry });
  }
}

/**
 * Middleware to automatically audit API requests
 */
export function auditMiddleware(action: AuditAction) {
  return (req: any, res: any, next: any) => {
    const originalSend = res.send;

    res.send = function (data: any) {
      const status = res.statusCode >= 200 && res.statusCode < 300 ? 'success' : 'error';

      logAuditEvent(action, {
        userId: req.user?.id || 'anonymous',
        userEmail: req.user?.email,
        ip: req.ip,
        userAgent: req.get('user-agent'),
        resource: req.path,
        resourceId: req.params?.id,
        status,
        metadata: {
          method: req.method,
          statusCode: res.statusCode,
        },
      });

      return originalSend.call(this, data);
    };

    next();
  };
}

/**
 * Query audit logs
 * For compliance and security investigations
 */
export async function queryAuditLogs(filters: {
  userId?: string;
  action?: AuditAction;
  startDate?: Date;
  endDate?: Date;
  status?: 'success' | 'failure' | 'error';
  limit?: number;
}): Promise<AuditLogEntry[]> {
  try {
    // TODO: Implement database query
    // const { data, error } = await supabase
    //   .from('audit_logs')
    //   .select('*')
    //   .eq('user_id', filters.userId)
    //   .eq('action', filters.action)
    //   .gte('timestamp', filters.startDate?.toISOString())
    //   .lte('timestamp', filters.endDate?.toISOString())
    //   .eq('status', filters.status)
    //   .limit(filters.limit || 100)
    //   .order('timestamp', { ascending: false });
    
    // if (error) throw error;
    // return data || [];

    return [];
  } catch (error) {
    logger.error('Failed to query audit logs', { error, filters });
    return [];
  }
}

/**
 * Export audit logs for compliance
 * Required for GDPR, SOC 2, etc.
 */
export async function exportAuditLogs(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<AuditLogEntry[]> {
  return queryAuditLogs({ userId, startDate, endDate, limit: 10000 });
}
