-- Migration: Create audit_logs table for security and compliance
-- Tracks critical operations for GDPR, SOC 2, and security investigations

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email TEXT,
  ip TEXT,
  user_agent TEXT,
  resource TEXT,
  resource_id UUID,
  old_value JSONB,
  new_value JSONB,
  status TEXT NOT NULL CHECK (status IN ('success', 'failure', 'error')),
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add comments for documentation
COMMENT ON TABLE audit_logs IS 'Audit trail for security and compliance tracking';
COMMENT ON COLUMN audit_logs.action IS 'Type of action performed (e.g., user_created, property_deleted)';
COMMENT ON COLUMN audit_logs.user_id IS 'User who performed the action';
COMMENT ON COLUMN audit_logs.ip IS 'IP address of the request';
COMMENT ON COLUMN audit_logs.resource IS 'API endpoint or resource accessed';
COMMENT ON COLUMN audit_logs.resource_id IS 'ID of the affected resource';
COMMENT ON COLUMN audit_logs.old_value IS 'Value before the change (for updates)';
COMMENT ON COLUMN audit_logs.new_value IS 'Value after the change (for updates)';
COMMENT ON COLUMN audit_logs.status IS 'Success, failure, or error';

-- Create indexes for efficient querying
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_status ON audit_logs(status);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Composite index for common queries
CREATE INDEX idx_audit_logs_user_action_time 
  ON audit_logs(user_id, action, timestamp DESC);

-- Enable Row Level Security
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own audit logs
CREATE POLICY "Users can view own audit logs"
  ON audit_logs
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: System/Service role can insert audit logs
CREATE POLICY "Service role can insert audit logs"
  ON audit_logs
  FOR INSERT
  WITH CHECK (true);

-- RLS Policy: Admins can view all audit logs
-- Uncomment when admin role is implemented
-- CREATE POLICY "Admins can view all audit logs"
--   ON audit_logs
--   FOR SELECT
--   USING (
--     EXISTS (
--       SELECT 1 FROM user_roles
--       WHERE user_roles.user_id = auth.uid()
--       AND user_roles.role = 'admin'
--     )
--   );

-- Function to automatically cleanup old audit logs (retention policy)
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs()
RETURNS void AS $$
BEGIN
  -- Delete audit logs older than 1 year
  DELETE FROM audit_logs
  WHERE created_at < NOW() - INTERVAL '1 year';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Schedule cleanup function (requires pg_cron extension)
-- Uncomment when pg_cron is available
-- SELECT cron.schedule('cleanup-audit-logs', '0 0 * * 0', 'SELECT cleanup_old_audit_logs()');

-- Grant necessary permissions
-- Service role needs insert access
GRANT INSERT ON audit_logs TO service_role;
GRANT SELECT ON audit_logs TO authenticated;
