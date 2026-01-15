# Incident Response Plan - 2easy Real Estate Dashboard

**Version**: 1.0  
**Last Updated**: January 2026  
**Review Cycle**: Quarterly

---

## 🎯 Purpose

This document outlines procedures for responding to production incidents affecting the 2easy Real Estate Dashboard, ensuring rapid resolution and minimal user impact.

---

## 📋 Incident Severity Levels

### SEV-1: Critical (P1)
**Impact**: System completely unavailable or major data loss
**Examples**:
- Complete service outage
- Database unavailable
- Data breach or security compromise
- Payment system failure
- Data corruption

**Response Time**: Immediate (< 15 minutes)  
**Resolution Target**: < 4 hours  
**Escalation**: Immediate, all hands on deck

### SEV-2: High (P2)
**Impact**: Major feature broken, significant user impact
**Examples**:
- Authentication system down
- Critical API endpoints failing
- Dashboard not loading
- Property creation failing
- High error rates (> 5%)

**Response Time**: < 30 minutes  
**Resolution Target**: < 8 hours  
**Escalation**: On-call engineer + backup

### SEV-3: Medium (P3)
**Impact**: Minor feature broken, workaround available
**Examples**:
- Single feature not working
- Non-critical API slow
- UI glitches
- Chart rendering issues
- Email notifications delayed

**Response Time**: < 2 hours  
**Resolution Target**: < 24 hours  
**Escalation**: On-call engineer

### SEV-4: Low (P4)
**Impact**: Cosmetic issues, no functional impact
**Examples**:
- Typos in UI
- Minor styling issues
- Non-critical logging errors
- Documentation errors

**Response Time**: Next business day  
**Resolution Target**: < 1 week  
**Escalation**: Regular development cycle

---

## 🚨 Incident Response Process

### 1. Detection & Alert
**How incidents are detected**:
- Automated monitoring alerts (Sentry, UptimeRobot)
- User reports (support tickets, social media)
- Internal team observation
- Health check failures

**Alert Channels**:
- Email: alerts@2easy.com
- Slack: #incidents channel
- PagerDuty (if configured)
- SMS for SEV-1

### 2. Initial Response (First 15 Minutes)

#### Acknowledge
1. Acknowledge the alert immediately
2. Post in #incidents Slack channel
3. Assign incident commander (IC)
4. Create incident ticket/document

**Incident Ticket Template**:
```
Title: [SEV-X] Brief description
Detected: [Timestamp]
Severity: [SEV-1/2/3/4]
Impact: [Description of user impact]
Status: Investigating
Commander: [Name]
```

#### Assess
1. Confirm the incident is real
2. Determine severity level
3. Identify affected services/users
4. Check for related issues
5. Review recent deployments

**Assessment Questions**:
- Is the service actually down or degraded?
- How many users are affected?
- Is data at risk?
- When did it start?
- What changed recently?

### 3. Triage & Investigation

#### Form Response Team
- **Incident Commander (IC)**: Coordinates response
- **Technical Lead**: Leads technical investigation
- **Communications Lead**: Updates stakeholders
- **Support Lead**: Handles user communications

#### Investigation Steps
1. Check monitoring dashboards (Sentry, Vercel, Supabase)
2. Review application logs
3. Check database health
4. Verify API endpoints
5. Test authentication flow
6. Review recent deployments
7. Check third-party service status

**Key Places to Check**:
```bash
# Application errors
- Sentry dashboard
- Vercel deployment logs
- Railway backend logs

# Infrastructure
- Vercel status page
- Supabase dashboard
- Railway status page

# Logs
- Backend logs in Railway
- Frontend errors in Sentry
- Database logs in Supabase
```

### 4. Communication

#### Internal Communication
Update #incidents channel every 30 minutes with:
- Current status
- What we know
- What we're trying
- ETA for next update

**Template**:
```
[12:30] UPDATE: Still investigating database connection issues.
Attempted restart - no improvement. Now checking connection pool settings.
Next update: 13:00
```

#### External Communication (If Public-Facing)
- Post on status page
- Tweet from @2easy (if applicable)
- Email affected users (if identifiable)

**Template**:
```
We're currently experiencing issues with [service].
Our team is investigating. Updates: [status page link]
```

### 5. Resolution

#### Fix Application
1. Identify root cause
2. Implement fix (hotfix branch if needed)
3. Test fix in staging (if time permits)
4. Deploy to production
5. Verify resolution
6. Monitor for 30 minutes

#### Rollback Procedure
If fix doesn't work or makes things worse:

```bash
# Vercel (Frontend)
1. Go to Vercel dashboard
2. Find previous deployment
3. Click "Promote to Production"

# Railway (Backend)
1. Go to Railway dashboard
2. Find previous deployment
3. Click "Rollback"

# Database (If migration issue)
1. Run rollback migration
2. Contact Supabase support if needed
```

### 6. Post-Incident

#### Immediate (Within 2 Hours)
1. Confirm incident resolved
2. Update all communications
3. Close incident ticket
4. Thank the team

#### Within 24 Hours
1. Write post-mortem (see template below)
2. Schedule post-mortem meeting
3. Create follow-up tasks
4. Update runbooks

#### Within 1 Week
1. Implement preventive measures
2. Update monitoring/alerts
3. Share learnings with team
4. Update documentation

---

## 📝 Post-Mortem Template

```markdown
# Post-Mortem: [Incident Title]

## Incident Summary
- **Date**: 2026-01-15
- **Duration**: 2 hours 15 minutes (10:30 - 12:45)
- **Severity**: SEV-2
- **Impact**: 500 users unable to create properties

## Timeline
- 10:30 - Alert triggered: High error rate on /api/v1/properties
- 10:32 - On-call engineer acknowledged
- 10:35 - Confirmed: Property creation returning 500 errors
- 10:45 - Identified: Database migration added NOT NULL constraint
- 11:00 - Fix: Rollback migration, add default value
- 11:15 - Deployed fix to production
- 11:20 - Verified resolution
- 12:45 - Monitoring period complete, incident closed

## Root Cause
Database migration added NOT NULL constraint on optional field
without providing default value, causing all new property
creations to fail.

## Contributing Factors
1. Migration not tested on staging with production data
2. No validation in migration for optional fields
3. Insufficient test coverage for property creation edge cases

## Resolution
1. Rolled back migration
2. Added default value for field
3. Re-deployed fixed migration
4. Added validation to prevent similar issues

## Impact
- 500 users affected (attempted property creation)
- 247 failed requests
- No data loss
- Users saw generic error message (poor UX)

## What Went Well
✅ Alert triggered quickly (< 2 minutes)
✅ Fast acknowledgment and triage
✅ Clear communication in #incidents
✅ Rollback procedure worked smoothly
✅ No data corruption

## What Went Wrong
❌ Migration not tested with production data
❌ Breaking change deployed to production
❌ No automatic rollback on high error rate
❌ Generic error message to users

## Action Items
- [ ] Add production data snapshot to staging (@user, due: 2026-01-20)
- [ ] Create migration checklist (@user, due: 2026-01-18)
- [ ] Improve error messages for users (@user, due: 2026-01-22)
- [ ] Add automatic rollback on error threshold (@user, due: 2026-01-25)
- [ ] Add integration test for property creation (@user, due: 2026-01-19)

## Lessons Learned
1. Always test migrations with production-like data
2. Add NOT NULL constraints in two-step process:
   - Step 1: Add column as nullable with default
   - Step 2: Make NOT NULL after backfill
3. Better error handling needed for database constraints
4. Consider canary deployments for risky changes
```

---

## 🔧 Common Issues & Runbooks

### Issue: Frontend Not Loading

**Symptoms**:
- Blank page
- "Failed to fetch" errors
- 502/503 errors

**Investigation**:
1. Check Vercel status page
2. Check Vercel deployment logs
3. Verify build completed successfully
4. Check browser console for errors

**Resolution**:
```bash
# Check latest deployment
vercel ls

# Rollback to previous
vercel promote [previous-deployment-url]

# Or redeploy
vercel --prod
```

### Issue: Authentication Failing

**Symptoms**:
- Users can't log in
- "Invalid credentials" for correct password
- JWT errors

**Investigation**:
1. Check Supabase dashboard
2. Verify Supabase API status
3. Check backend logs for auth errors
4. Test with known good credentials

**Resolution**:
```bash
# Check Supabase connection
curl https://[project-id].supabase.co/rest/v1/

# Verify environment variables
railway logs | grep SUPABASE

# Test authentication
curl -X POST https://api.2easy.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Issue: Database Connection Errors

**Symptoms**:
- "Connection pool exhausted"
- "Database unavailable"
- Timeout errors

**Investigation**:
1. Check Supabase dashboard
2. Verify connection pool usage
3. Check for long-running queries
4. Look for connection leaks

**Resolution**:
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Kill long-running queries
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'active'
AND query_start < NOW() - INTERVAL '5 minutes';

-- Check connection pool settings
SHOW max_connections;
```

### Issue: High API Error Rate

**Symptoms**:
- Error rate > 5%
- Multiple endpoints failing
- Timeout errors

**Investigation**:
1. Check Sentry for error patterns
2. Review backend logs
3. Check database performance
4. Verify third-party services (Supabase, etc.)

**Resolution**:
1. Identify most common error
2. Fix or rollback recent changes
3. Scale infrastructure if load issue
4. Add rate limiting if abuse

### Issue: Performance Degradation

**Symptoms**:
- Slow page loads
- API timeouts
- High latency

**Investigation**:
1. Check Vercel Analytics
2. Review backend performance
3. Check database query performance
4. Look for N+1 queries

**Resolution**:
```sql
-- Find slow queries
SELECT query, mean_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Add missing indexes
CREATE INDEX CONCURRENTLY idx_properties_user_id 
ON properties(user_id);
```

---

## 📞 Escalation Contacts

### Internal Team
| Role | Name | Contact | Availability |
|------|------|---------|--------------|
| Primary On-Call | TBD | +1-XXX-XXX-XXXX | 24/7 |
| Backup On-Call | TBD | +1-XXX-XXX-XXXX | 24/7 |
| CTO | TBD | +1-XXX-XXX-XXXX | 9am-6pm |

### External Vendors
| Service | Support | Contact | SLA |
|---------|---------|---------|-----|
| Vercel | Premium Support | support@vercel.com | 1h response |
| Supabase | Enterprise Support | support@supabase.io | 2h response |
| Railway | Standard Support | help@railway.app | 4h response |

---

## 🔐 Security Incident Response

### Suspected Security Breach

**STOP - Do Not Panic**:
1. Do NOT shut down systems (preserve evidence)
2. Do NOT announce publicly yet
3. Do escalate to security team immediately

**Immediate Actions**:
1. Isolate affected systems (if possible without data loss)
2. Preserve logs and evidence
3. Contact security team
4. Assess scope of breach
5. Identify compromised data

**Communication**:
- Internal: Security team only (no public channels)
- External: Legal counsel before any public disclosure
- Users: Only after legal review and plan in place

**Legal Requirements**:
- GDPR: Notify within 72 hours if personal data affected
- CCPA: Notify users "without unreasonable delay"
- Document everything for compliance

---

## 🧪 Testing Incident Response

### Quarterly Drills
1. Simulate SEV-2 incident
2. Practice runbooks
3. Test communication channels
4. Review and update procedures

### Metrics to Track
- Time to detection
- Time to acknowledgment
- Time to resolution
- Communication effectiveness
- Post-mortem completion rate

---

**Remember**: Stay calm, communicate clearly, and focus on restoring service first, investigating second.
