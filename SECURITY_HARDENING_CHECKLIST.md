# Security Hardening Checklist - 2easy Real Estate Dashboard

## Overview

This comprehensive security checklist covers all aspects of application security based on OWASP Top 10, industry best practices, and compliance requirements.

---

## OWASP Top 10 (2021) Coverage

### A01:2021 – Broken Access Control

#### Authentication
- [ ] JWT tokens implemented with secure algorithm (HS256 or RS256)
- [ ] Token expiration configured (7 days max)
- [ ] Refresh token rotation implemented
- [ ] Password requirements enforced (min 8 chars, mixed case, numbers)
- [ ] Password hashing with bcrypt (cost factor 10+)
- [ ] Account lockout after failed attempts (5 attempts, 15 min lockout)
- [ ] Session invalidation on logout
- [ ] No credentials in URL parameters
- [ ] No credentials in localStorage (use httpOnly cookies for tokens)
- [ ] Multi-factor authentication support (optional, planned)

#### Authorization
- [ ] Row Level Security (RLS) enabled on all database tables
- [ ] User can only access their own properties
- [ ] API endpoints verify ownership before operations
- [ ] Admin routes properly protected
- [ ] No privilege escalation possible
- [ ] Service role key used only server-side
- [ ] API key rotation schedule defined

#### Access Control
- [ ] All routes require authentication by default
- [ ] Public routes explicitly whitelisted
- [ ] CORS configured with specific origins only
- [ ] No directory listing enabled
- [ ] File upload restrictions in place
- [ ] API rate limiting per user/IP

**Testing:**
```bash
# Test unauthorized access
curl https://api.2easy.com/api/v1/properties
# Should return 401 Unauthorized

# Test accessing another user's property
curl -H "Authorization: Bearer USER1_TOKEN" \
  https://api.2easy.com/api/v1/properties/USER2_PROPERTY_ID
# Should return 403 Forbidden

# Test RLS in database
SELECT * FROM properties WHERE user_id != auth.uid();
# Should return empty result
```

---

### A02:2021 – Cryptographic Failures

#### Data at Rest
- [ ] Database encryption enabled (Supabase default)
- [ ] Sensitive fields encrypted (if storing credit cards, SSN, etc.)
- [ ] Backup encryption enabled
- [ ] Environment variables secured (never committed)
- [ ] Secrets stored in secure vault (GitHub Secrets, AWS Secrets Manager)
- [ ] API keys rotated regularly (every 90 days)

#### Data in Transit
- [ ] HTTPS enforced everywhere (TLS 1.3)
- [ ] HTTP redirects to HTTPS
- [ ] HSTS headers configured (max-age=31536000)
- [ ] Certificate valid and not self-signed
- [ ] API calls use HTTPS only
- [ ] WebSocket connections use WSS (if applicable)
- [ ] No mixed content warnings

#### Hashing & Encryption
- [ ] Passwords hashed with bcrypt (never MD5, SHA1)
- [ ] JWT signed with strong secret (min 32 chars)
- [ ] Crypto.randomBytes() used for tokens (not Math.random())
- [ ] Sensitive data never logged
- [ ] No hardcoded secrets in code
- [ ] Environment-specific secrets

**Testing:**
```bash
# Test HTTPS redirect
curl -I http://2easy.com
# Should return 301/302 to https://

# Check TLS version
nmap --script ssl-enum-ciphers -p 443 2easy.com
# Should only show TLS 1.2 and 1.3

# Check certificate
openssl s_client -connect 2easy.com:443
# Verify certificate chain is valid
```

---

### A03:2021 – Injection

#### SQL Injection
- [ ] All database queries use parameterized statements
- [ ] No string concatenation in SQL queries
- [ ] ORM/query builder used (Supabase client)
- [ ] Input validation on all user inputs
- [ ] Prepared statements for complex queries
- [ ] Database user has minimal permissions
- [ ] No dynamic table/column names from user input

#### NoSQL Injection
- [ ] JSON inputs validated before database insertion
- [ ] No eval() or Function() with user input
- [ ] Mongoose/MongoDB queries properly escaped (if using)

#### Command Injection
- [ ] No shell commands executed with user input
- [ ] If necessary, use parameterized commands
- [ ] Whitelist allowed commands
- [ ] Sanitize all file paths

#### LDAP/XML Injection
- [ ] Not applicable (not using LDAP/XML)

**Testing:**
```bash
# Test SQL injection attempts
curl -X POST https://api.2easy.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin'\'' OR 1=1--","password":"any"}'
# Should fail validation

# Test command injection
curl -X POST https://api.2easy.com/api/v1/properties \
  -H "Authorization: Bearer TOKEN" \
  -d '{"street":"; rm -rf /","city":"test"}'
# Should fail validation
```

---

### A04:2021 – Insecure Design

#### Security Architecture
- [ ] Threat modeling completed
- [ ] Security requirements documented
- [ ] Defense in depth strategy implemented
- [ ] Principle of least privilege applied
- [ ] Secure defaults configured
- [ ] Fail securely (errors don't expose info)
- [ ] Rate limiting on all endpoints
- [ ] Input validation at multiple layers

#### Business Logic
- [ ] No race conditions in critical operations
- [ ] Transaction isolation configured
- [ ] Idempotency for critical operations
- [ ] Proper state machine for workflows
- [ ] Business rules enforced server-side
- [ ] No client-side security controls only

#### Resource Limits
- [ ] File upload size limits (10MB max)
- [ ] Request body size limits (1MB max)
- [ ] Query result pagination enforced
- [ ] Connection pool limits configured
- [ ] Memory limits on processes
- [ ] Timeout on long operations

**Testing:**
```bash
# Test rate limiting
for i in {1..150}; do
  curl https://api.2easy.com/api/v1/properties
done
# Should get 429 Too Many Requests after 100

# Test file size limits
dd if=/dev/zero of=large.jpg bs=1M count=20
curl -X POST -F "file=@large.jpg" https://api.2easy.com/upload
# Should return 413 Payload Too Large
```

---

### A05:2021 – Security Misconfiguration

#### Server Configuration
- [ ] Security headers configured (see list below)
- [ ] Default credentials changed
- [ ] Unnecessary features disabled
- [ ] Error messages don't expose stack traces in production
- [ ] Directory listing disabled
- [ ] Admin interfaces not publicly accessible
- [ ] Default accounts removed
- [ ] File permissions restrictive (644 files, 755 dirs)

#### Framework Configuration
- [ ] React development mode disabled in production
- [ ] Source maps disabled or not exposed publicly
- [ ] Debug mode disabled
- [ ] Verbose logging disabled in production
- [ ] CORS properly configured (not *)
- [ ] CSP headers configured

#### Dependency Management
- [ ] Dependencies up to date
- [ ] No known vulnerable dependencies (npm audit clean)
- [ ] Lockfile committed (package-lock.json)
- [ ] No unnecessary dependencies
- [ ] Development dependencies not in production
- [ ] Dependency scanning in CI/CD

**Required Security Headers:**
```nginx
# Vercel configuration (vercel.json)
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.2easy.com https://*.supabase.co
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

**Testing:**
```bash
# Check security headers
curl -I https://2easy.com
# Verify all security headers present

# Check for exposed files
curl https://2easy.com/.env
curl https://2easy.com/.git/config
curl https://2easy.com/package.json
# All should return 404

# Run security scanner
npm audit
snyk test
```

---

### A06:2021 – Vulnerable and Outdated Components

#### Dependency Management
- [ ] All dependencies up to date
- [ ] npm audit run weekly
- [ ] Snyk/Dependabot configured
- [ ] Critical vulnerabilities patched within 24h
- [ ] High vulnerabilities patched within 7 days
- [ ] Medium/low vulnerabilities tracked
- [ ] No end-of-life dependencies

#### Monitoring
- [ ] Automated dependency scanning in CI/CD
- [ ] Security alerts configured
- [ ] Vulnerability disclosure process defined
- [ ] Patch management process documented

**Testing:**
```bash
# Check for vulnerabilities
npm audit --production
npm audit --audit-level=moderate

# Using Snyk
npx snyk test
npx snyk monitor

# Check dependency versions
npm outdated
```

---

### A07:2021 – Identification and Authentication Failures

#### Password Security
- [ ] Password complexity requirements enforced
- [ ] Password strength meter shown to users
- [ ] Common passwords blocked (top 10k list)
- [ ] No password hints or security questions
- [ ] Secure password reset flow
- [ ] Password reset tokens expire (1 hour)
- [ ] Account recovery requires email verification

#### Session Management
- [ ] Session tokens cryptographically random
- [ ] Tokens expire after inactivity
- [ ] Logout invalidates tokens
- [ ] Concurrent session limits (optional)
- [ ] Session fixation prevented
- [ ] Tokens stored in httpOnly cookies (not localStorage)

#### Multi-Factor Authentication
- [ ] MFA support planned (not implemented yet)
- [ ] TOTP (Time-based One-Time Password) planned
- [ ] Backup codes for account recovery planned

**Testing:**
```bash
# Test weak password rejection
curl -X POST https://api.2easy.com/api/v1/auth/signup \
  -d '{"email":"test@test.com","password":"password123"}'
# Should fail validation

# Test password reset flow
curl -X POST https://api.2easy.com/api/v1/auth/reset-password \
  -d '{"email":"test@test.com"}'
# Should send email, token should expire
```

---

### A08:2021 – Software and Data Integrity Failures

#### Code Integrity
- [ ] Subresource Integrity (SRI) for external scripts
- [ ] Code signing for releases (optional)
- [ ] Git commit signing (optional)
- [ ] Dependency integrity checks (lockfile)
- [ ] Build artifacts checksums verified

#### CI/CD Security
- [ ] CI/CD pipelines secured
- [ ] Secrets not exposed in logs
- [ ] Build environments isolated
- [ ] Deployment approvals required for production
- [ ] Audit trail for deployments

#### Data Integrity
- [ ] Database foreign key constraints
- [ ] Validation on data mutations
- [ ] Audit logs for critical changes
- [ ] Backup integrity verified regularly

**Testing:**
```bash
# Verify lockfile integrity
npm ci
# Should fail if lockfile doesn't match package.json

# Check for unsigned commits (optional)
git log --show-signature

# Verify build reproducibility
npm run build
sha256sum dist/assets/*.js
```

---

### A09:2021 – Security Logging and Monitoring Failures

#### Logging
- [ ] All authentication events logged
- [ ] Failed login attempts logged
- [ ] Authorization failures logged
- [ ] Input validation failures logged
- [ ] High-value transactions logged
- [ ] Logs include timestamp, user, action
- [ ] Logs don't include sensitive data (passwords, tokens)
- [ ] Logs protected from tampering
- [ ] Log retention policy defined (90 days)

#### Monitoring
- [ ] Real-time monitoring configured (Sentry)
- [ ] Error tracking configured
- [ ] Performance monitoring active
- [ ] Security alerts configured
- [ ] Anomaly detection (optional)
- [ ] Uptime monitoring (UptimeRobot)

#### Incident Response
- [ ] Incident response plan documented
- [ ] Security contact defined
- [ ] Escalation procedures defined
- [ ] Breach notification procedures defined
- [ ] Post-incident review process

**Testing:**
```bash
# Verify logging
tail -f /var/log/application.log
# Attempt failed login, verify it's logged

# Test alerting
# Trigger high error rate, verify alert received

# Review logs for sensitive data
grep -i "password\|token\|secret" /var/log/*.log
# Should return nothing
```

---

### A10:2021 – Server-Side Request Forgery (SSRF)

#### Input Validation
- [ ] All URLs validated and sanitized
- [ ] Whitelist allowed domains for external requests
- [ ] No user-controlled URLs in server requests
- [ ] IP address validation (block private ranges)
- [ ] DNS rebinding protection

#### Network Segmentation
- [ ] Backend services not directly accessible from internet
- [ ] Firewall rules restrict outbound connections
- [ ] API gateway for external integrations

**Testing:**
```bash
# Test SSRF attempts
curl -X POST https://api.2easy.com/api/v1/import \
  -d '{"url":"http://169.254.169.254/latest/meta-data/"}'
# Should be blocked

curl -X POST https://api.2easy.com/api/v1/import \
  -d '{"url":"http://localhost:8080/admin"}'
# Should be blocked
```

---

## Additional Security Measures

### Cross-Site Scripting (XSS) Protection

#### Frontend
- [ ] React auto-escaping utilized (default)
- [ ] No dangerouslySetInnerHTML without sanitization
- [ ] User input sanitized before display
- [ ] CSP headers configured
- [ ] X-XSS-Protection header set

#### Backend
- [ ] Output encoding for all user input
- [ ] HTML entities escaped in responses
- [ ] JSON responses properly content-typed

**Testing:**
```bash
# Test XSS in input fields
# Input: <script>alert('XSS')</script>
# Should be escaped to: &lt;script&gt;alert('XSS')&lt;/script&gt;

# Test reflected XSS
curl "https://2easy.com/search?q=<script>alert(1)</script>"
# Should escape in response
```

---

### Cross-Site Request Forgery (CSRF) Protection

- [ ] CSRF tokens on state-changing operations
- [ ] SameSite cookie attribute set (Strict or Lax)
- [ ] Origin header validation
- [ ] Custom request headers required for API
- [ ] GET requests idempotent (no state changes)

**Testing:**
```bash
# Test CSRF protection
# Create HTML with form auto-submitting to API
# Should be rejected without proper token/header
```

---

### Clickjacking Protection

- [ ] X-Frame-Options: DENY header set
- [ ] CSP frame-ancestors directive configured
- [ ] Sensitive pages can't be embedded in iframe

**Testing:**
```bash
# Create HTML with iframe embedding app
<iframe src="https://2easy.com"></iframe>
# Should be blocked by X-Frame-Options
```

---

### API Security

#### Rate Limiting
- [ ] Rate limiting per IP address (100 req/15min)
- [ ] Rate limiting per user (200 req/15min)
- [ ] Stricter limits on authentication endpoints (5 req/min)
- [ ] Rate limit headers returned (X-RateLimit-*)
- [ ] 429 status code on limit exceeded

#### API Authentication
- [ ] API keys for third-party integrations
- [ ] OAuth 2.0 for user authorization
- [ ] JWT tokens for stateless auth
- [ ] Token refresh mechanism
- [ ] API versioning implemented (/api/v1/)

#### Input Validation
- [ ] All inputs validated with Zod schemas
- [ ] Request size limits enforced
- [ ] Content-Type validation
- [ ] JSON parsing errors handled gracefully
- [ ] Query parameter sanitization

**Testing:**
```bash
# Test rate limiting
for i in {1..150}; do
  curl https://api.2easy.com/api/v1/properties
done

# Test input validation
curl -X POST https://api.2easy.com/api/v1/properties \
  -H "Content-Type: application/json" \
  -d '{"invalid":"data"}'
# Should return 400 Bad Request
```

---

## Privacy & Compliance

### GDPR Compliance

#### Data Collection
- [ ] Privacy policy published and accessible
- [ ] Cookie consent implemented (if using analytics cookies)
- [ ] Clear purpose for data collection stated
- [ ] Minimal data collection (only necessary data)
- [ ] Data retention policy defined

#### User Rights
- [ ] Right to access data (export functionality)
- [ ] Right to deletion (account deletion implemented)
- [ ] Right to rectification (profile editing)
- [ ] Right to data portability (export to CSV/JSON)
- [ ] Right to restrict processing (optional features)

#### Data Protection
- [ ] Data encrypted at rest and in transit
- [ ] Access controls on personal data
- [ ] Data breach notification procedure
- [ ] Data protection impact assessment (DPIA) completed
- [ ] Data processing agreement with Supabase

**Implementation:**
```typescript
// Export user data (GDPR right to access)
export async function exportUserData(userId: string) {
  const properties = await getPropertiesForUser(userId);
  const profile = await getUserProfile(userId);

  return {
    profile,
    properties,
    exportedAt: new Date().toISOString(),
  };
}

// Delete user data (GDPR right to deletion)
export async function deleteUserData(userId: string) {
  // Delete all user properties
  await deletePropertiesForUser(userId);

  // Delete user account
  await deleteUserAccount(userId);

  // Log deletion for audit
  await logDataDeletion(userId);
}
```

---

### CCPA Compliance (California)

- [ ] "Do Not Sell My Personal Information" link (if applicable)
- [ ] Opt-out mechanism for data sales
- [ ] Notice of data collection practices
- [ ] Consumer rights request process

---

## Security Testing

### Automated Security Testing

#### SAST (Static Application Security Testing)
```bash
# ESLint security rules
npm install --save-dev eslint-plugin-security
# Add to .eslintrc.json

# Semgrep for security patterns
npx semgrep --config=auto .
```

#### DAST (Dynamic Application Security Testing)
```bash
# OWASP ZAP
docker run -t owasp/zap2docker-stable zap-baseline.py -t https://2easy.com

# Burp Suite (manual)
# Configure proxy and scan application
```

#### Dependency Scanning
```bash
# npm audit
npm audit --production

# Snyk
npx snyk test
npx snyk monitor

# GitHub Dependabot
# Enable in repository settings
```

### Manual Security Testing

#### Penetration Testing Checklist
- [ ] Authentication bypass attempts
- [ ] Authorization bypass attempts (horizontal, vertical)
- [ ] SQL injection attempts (all input fields)
- [ ] XSS attempts (stored, reflected, DOM-based)
- [ ] CSRF attacks
- [ ] Session fixation/hijacking
- [ ] Insecure direct object references
- [ ] File upload vulnerabilities
- [ ] Business logic flaws
- [ ] Information disclosure

#### Security Tools
- [ ] Burp Suite for manual testing
- [ ] OWASP ZAP for automated scanning
- [ ] Postman for API testing
- [ ] SQLMap for SQL injection testing
- [ ] Nikto for web server scanning

---

## Security Maintenance

### Regular Tasks

#### Daily
- [ ] Review security alerts (Snyk, Dependabot)
- [ ] Monitor error logs for anomalies
- [ ] Check uptime status

#### Weekly
- [ ] Run npm audit
- [ ] Review failed login attempts
- [ ] Check for new CVEs affecting dependencies

#### Monthly
- [ ] Security patch updates
- [ ] Review access logs
- [ ] Update security documentation
- [ ] Test backup restoration

#### Quarterly
- [ ] Full security audit
- [ ] Penetration testing (internal)
- [ ] Review and update security policies
- [ ] Security training for team
- [ ] Rotate API keys and secrets

#### Annually
- [ ] External penetration testing
- [ ] Security architecture review
- [ ] Compliance audit (GDPR, etc.)
- [ ] Disaster recovery drill
- [ ] Update threat model

---

## Incident Response Plan

### Preparation
1. Incident response team identified
2. Contact list maintained
3. Escalation procedures documented
4. Communication templates prepared
5. Post-incident review process defined

### Detection
1. Monitoring alerts trigger investigation
2. User reports escalated
3. Security logs reviewed
4. Anomalies investigated

### Containment
1. Identify affected systems
2. Isolate compromised components
3. Prevent further damage
4. Preserve evidence
5. Notify stakeholders

### Eradication
1. Remove threat (malware, unauthorized access)
2. Patch vulnerabilities
3. Change compromised credentials
4. Verify no backdoors remain

### Recovery
1. Restore from clean backups
2. Verify system integrity
3. Monitor for recurrence
4. Gradual restoration of service

### Post-Incident
1. Document incident details
2. Root cause analysis
3. Lessons learned
4. Update security measures
5. Training and awareness

---

## Security Contacts

**Security Team:**
- Lead: [Name] - security@2easy.com
- DevOps: [Name] - devops@2easy.com
- Emergency: security-emergency@2easy.com

**Responsible Disclosure:**
- Submit vulnerabilities to: security@2easy.com
- PGP key: [link]
- Response time: 48 hours
- Resolution: Critical (24h), High (7d), Medium (30d)

**External Resources:**
- Supabase Security: security@supabase.io
- Vercel Security: security@vercel.com
- Railway Security: security@railway.app

---

## Compliance Checklist

### Production Readiness
- [ ] All critical vulnerabilities resolved
- [ ] Security headers configured
- [ ] HTTPS enforced
- [ ] Authentication hardened
- [ ] Authorization verified
- [ ] Input validation complete
- [ ] Output encoding implemented
- [ ] Rate limiting active
- [ ] Logging and monitoring configured
- [ ] Incident response plan documented
- [ ] Security testing passed
- [ ] Privacy policy published
- [ ] Data protection measures active
- [ ] Backup and recovery tested

### Pre-Launch Security Audit
- [ ] OWASP Top 10 coverage verified
- [ ] Penetration testing completed
- [ ] Dependency vulnerabilities resolved
- [ ] Security headers validated
- [ ] Access controls tested
- [ ] Data encryption verified
- [ ] Compliance requirements met
- [ ] Security documentation complete

---

## Security Score

**Target: 95%+ before production launch**

Current Status: ___/100

- OWASP Top 10 Coverage: ___/10
- Security Headers: ___/7
- Authentication Security: ___/10
- Authorization Security: ___/10
- Data Protection: ___/10
- API Security: ___/10
- Dependency Security: ___/10
- Logging & Monitoring: ___/10
- Compliance: ___/10
- Testing Coverage: ___/13

---

**Version:** 1.0.0
**Last Updated:** January 15, 2024
**Next Review:** March 15, 2024
