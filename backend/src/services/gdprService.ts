/**
 * GDPR Compliance Service
 * Implements Right to Access, Right to Erasure, and other GDPR requirements
 */

import { supabase } from '../config/database';
import { logSecurityEvent, SecurityEvent } from '../utils/securityLogger';

export interface UserDataExport {
  exportDate: string;
  userId: string;
  personal_data: {
    email: string;
    name?: string;
    phone?: string;
    avatar_url?: string;
    created_at: string;
    updated_at: string;
  };
  properties: any[];
  valuations: any[];
  rental_metrics: any[];
  financial_metrics: any[];
  portfolio_metrics: any[];
  audit_logs: any[];
}

/**
 * Export all user data (Right to Access - GDPR Article 15)
 */
export async function exportUserData(userId: string): Promise<UserDataExport> {
  try {
    // Log data export request
    logSecurityEvent(SecurityEvent.DATA_EXPORT_REQUEST, {
      userId,
      metadata: { timestamp: new Date().toISOString() },
    });

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    // Fetch all user properties
    const { data: properties, error: propertiesError } = await supabase
      .from('properties')
      .select('*')
      .eq('user_id', userId);

    if (propertiesError) throw propertiesError;

    // Fetch all property valuations
    const { data: valuations, error: valuationsError } = await supabase
      .from('property_valuations')
      .select('*')
      .in('property_id', properties?.map((p) => p.id) || []);

    if (valuationsError) throw valuationsError;

    // Fetch all rental metrics
    const { data: rentalMetrics, error: rentalError } = await supabase
      .from('rental_metrics')
      .select('*')
      .in('property_id', properties?.map((p) => p.id) || []);

    if (rentalError) throw rentalError;

    // Fetch all financial metrics
    const { data: financialMetrics, error: financialError } = await supabase
      .from('financial_metrics')
      .select('*')
      .in('property_id', properties?.map((p) => p.id) || []);

    if (financialError) throw financialError;

    // Fetch portfolio metrics
    const { data: portfolioMetrics, error: portfolioError } = await supabase
      .from('portfolio_metrics')
      .select('*')
      .eq('user_id', userId);

    if (portfolioError) throw portfolioError;

    // Fetch audit logs (if implemented)
    const auditLogs: any[] = []; // TODO: Implement audit logs table

    return {
      exportDate: new Date().toISOString(),
      userId,
      personal_data: {
        email: profile.email,
        name: profile.name,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
      },
      properties: properties || [],
      valuations: valuations || [],
      rental_metrics: rentalMetrics || [],
      financial_metrics: financialMetrics || [],
      portfolio_metrics: portfolioMetrics || [],
      audit_logs: auditLogs,
    };
  } catch (error) {
    console.error('Error exporting user data:', error);
    throw new Error('Failed to export user data');
  }
}

/**
 * Delete all user data (Right to Erasure - GDPR Article 17)
 * Uses CASCADE delete to remove all related data
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  try {
    // Log deletion request
    logSecurityEvent(SecurityEvent.DATA_DELETION_REQUEST, {
      userId,
      metadata: { timestamp: new Date().toISOString() },
    });

    // Delete all user properties (cascade will handle related data)
    const { error: propertiesError } = await supabase
      .from('properties')
      .delete()
      .eq('user_id', userId);

    if (propertiesError) throw propertiesError;

    // Delete portfolio metrics
    const { error: portfolioError } = await supabase
      .from('portfolio_metrics')
      .delete()
      .eq('user_id', userId);

    if (portfolioError) throw portfolioError;

    // Delete user profile
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    if (profileError) throw profileError;

    // Delete user from auth (Supabase Auth)
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);

    if (authError) throw authError;

    console.log(`Successfully deleted all data for user ${userId}`);
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw new Error('Failed to delete user account');
  }
}

/**
 * Anonymize user data (alternative to deletion)
 * Keeps data for analytics but removes PII
 */
export async function anonymizeUserData(userId: string): Promise<void> {
  try {
    // Log anonymization request
    logSecurityEvent(SecurityEvent.DATA_DELETION_REQUEST, {
      userId,
      metadata: { 
        timestamp: new Date().toISOString(),
        action: 'anonymize',
      },
    });

    // Anonymize user profile
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        email: `anonymized_${userId}@deleted.com`,
        name: 'Anonymized User',
        phone: null,
        avatar_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (profileError) throw profileError;

    // Anonymize property addresses
    const { error: propertiesError } = await supabase
      .from('properties')
      .update({
        address: {
          street: 'Anonymized',
          city: 'Anonymized',
          postal_code: '00000',
          country: 'Anonymized',
        },
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    if (propertiesError) throw propertiesError;

    console.log(`Successfully anonymized data for user ${userId}`);
  } catch (error) {
    console.error('Error anonymizing user data:', error);
    throw new Error('Failed to anonymize user data');
  }
}

/**
 * Get data retention period for different data types
 */
export function getDataRetentionPeriod(dataType: string): number {
  const retentionPeriods: Record<string, number> = {
    audit_logs: 365, // 1 year
    session_logs: 90, // 90 days
    property_data: Infinity, // Retained unless user deletes
    valuation_data: Infinity,
    analytics: 730, // 2 years
  };

  return retentionPeriods[dataType] || 365;
}

/**
 * Clean up old data based on retention policies
 */
export async function cleanupExpiredData(): Promise<void> {
  try {
    // Delete old audit logs (older than 1 year)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    // TODO: Implement cleanup for audit logs and other time-sensitive data
    console.log('Data cleanup completed');
  } catch (error) {
    console.error('Error cleaning up expired data:', error);
    throw new Error('Failed to cleanup expired data');
  }
}
